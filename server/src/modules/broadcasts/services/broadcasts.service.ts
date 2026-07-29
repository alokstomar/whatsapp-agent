import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { WhatsAppService } from '../../whatsapp/whatsapp.service';
import { VariableResolverService, RecipientContext } from './variable-resolver.service';
import { BroadcastMessageBuilderService } from './broadcast-message-builder.service';
import { OutboxService } from '../../queues/services/outbox.service';
import { BroadcastEntity, BroadcastRecipient } from '../entities/broadcast.entity';
import { CreateBroadcastDto, SendBroadcastDto, UpdateDraftDto, ScheduleBroadcastDto } from '../dto';
import {
  BroadcastCreatedEvent,
  BroadcastQueuedEvent,
} from '../events/broadcast.events';
import { EmployeesService } from '../../employees/employees.service';
import { ConversationsService } from '../../conversations/conversations.service';
import { MessagesService } from '../../messages/messages.service';

@Injectable()
export class BroadcastsService {
  private readonly logger = new Logger(BroadcastsService.name);
  private broadcasts: BroadcastEntity[] = [];

  constructor(
    private readonly whatsappService: WhatsAppService,
    private readonly variableResolver: VariableResolverService,
    private readonly messageBuilder: BroadcastMessageBuilderService,
    private readonly outboxService: OutboxService,
    private readonly eventEmitter: EventEmitter2,
    private readonly employeesService: EmployeesService,
    private readonly conversationsService: ConversationsService,
    private readonly messagesService: MessagesService,
  ) {}

  public async getAllBroadcasts(): Promise<BroadcastEntity[]> {
    return this.broadcasts;
  }

  public async getBroadcastById(id: string): Promise<BroadcastEntity> {
    const bc = this.broadcasts.find((b) => b.id === id);
    if (!bc) throw new NotFoundException(`Broadcast with ID '${id}' not found`);
    return bc;
  }

  public async createDraft(dto: CreateBroadcastDto): Promise<BroadcastEntity> {
    const newBc: BroadcastEntity = {
      id: `bc_${Date.now()}`,
      name: dto.name || `Draft Broadcast ${new Date().toLocaleDateString()}`,
      type: 'manual',
      status: 'draft',
      templateId: dto.templateId,
      language: dto.language || 'en',
      rawMessage: dto.message,
      attachmentIds: dto.attachmentIds || [],
      recipientIds: dto.recipientIds || [],
      audienceCount: dto.recipientIds?.length || 0,
      delivered: 0,
      read: 0,
      failed: 0,
      replied: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      sentAt: null,
      scheduledAt: null,
    };

    this.broadcasts.unshift(newBc);
    this.eventEmitter.emit('broadcast.created', new BroadcastCreatedEvent(newBc.id, newBc.name, newBc.audienceCount));
    return newBc;
  }

  public async sendBroadcast(dto: SendBroadcastDto): Promise<BroadcastEntity> {
    // ─── 1. Resolve real employees from Prisma ────────────────────────────────
    const allEmployeesRes = await this.employeesService.getAllEmployees({ limit: 1000 });
    const allEmployees = allEmployeesRes.data as any[];

    const targetRecipientIds: string[] = dto.recipientIds?.length > 0
      ? dto.recipientIds
      : allEmployees.map((e: any) => e.id);

    const recipients: BroadcastRecipient[] = targetRecipientIds
      .map((empId) => {
        const emp = allEmployees.find((e: any) => e.id === empId);
        if (!emp) {
          this.logger.warn(`Employee ${empId} not found in database — skipping`);
          return null;
        }
        return {
          id: `rec_${Date.now()}_${empId}`,
          broadcastId: '',
          employeeId: emp.id,
          phone: emp.phone,
          name: emp.name,
          department: emp.department,
          resolvedMessage: '',
          status: 'queued',
        } as BroadcastRecipient;
      })
      .filter(Boolean) as BroadcastRecipient[];

    if (recipients.length === 0) {
      throw new NotFoundException('No valid recipients found for this broadcast. Please check employee records.');
    }

    // ─── 2. Create broadcast entity ───────────────────────────────────────────
    const bc: BroadcastEntity = {
      id: `bc_${Date.now()}`,
      name: dto.name || `Broadcast Campaign ${new Date().toLocaleTimeString()}`,
      type: 'manual',
      status: 'queued',
      templateId: dto.templateId,
      language: dto.language || 'en',
      rawMessage: dto.message,
      attachmentIds: dto.attachmentIds || [],
      recipientIds: targetRecipientIds,
      audienceCount: recipients.length,
      delivered: 0,
      read: 0,
      failed: 0,
      replied: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      sentAt: new Date().toISOString(),
      scheduledAt: null,
      recipients,
    };

    recipients.forEach((r) => (r.broadcastId = bc.id));
    this.broadcasts.unshift(bc);

    this.eventEmitter.emit('broadcast.queued', new BroadcastQueuedEvent(bc.id, bc.audienceCount));

    // ─── 3. Queue outbound messages + create/update inbox conversations ───────
    for (const recipient of recipients) {
      const emp = allEmployees.find((e: any) => e.id === recipient.employeeId) || {
        id: recipient.employeeId,
        name: recipient.name,
        department: recipient.department,
        phone: recipient.phone,
      };

      const empContext: RecipientContext = {
        id: emp.id,
        name: emp.name,
        department: emp.department || 'General',
        phone: emp.phone,
        manager: emp.manager || undefined,
        company: emp.company || undefined,
        office: emp.office || undefined,
      };

      const resolvedMessage = this.variableResolver.resolve(bc.rawMessage || '', empContext);
      recipient.resolvedMessage = resolvedMessage;

      let payload: any;
      let msgType: 'template' | 'text' = 'text';

      if (bc.templateId) {
        msgType = 'template';
        payload = this.messageBuilder.buildTemplatePayload(
          recipient.phone,
          bc.templateId,
          bc.language || 'en',
          [emp.name, emp.department || 'General'],
        );
      } else {
        payload = this.messageBuilder.buildTextPayload(recipient.phone, resolvedMessage);
      }

      // Queue message for delivery via WhatsApp
      await this.outboxService.createOutboxMessage({
        broadcastId: bc.id,
        recipientPhone: recipient.phone,
        messageType: msgType,
        payload,
      });

      // Create/update inbox conversation so this appears in the Inbox immediately
      try {
        const conv = await this.conversationsService.findOrCreateByPhone(recipient.phone, recipient.name);
        // Add actual broadcast message item into the conversation message thread
        await this.messagesService.addMessageForConversation(conv.id, {
          from: 'bot',
          type: 'text',
          text: `📢 Broadcast: ${resolvedMessage}`,
          timestamp: new Date().toISOString(),
          status: 'delivered',
        });
        // Update conversation with broadcast context
        await this.conversationsService.updateConversation(conv.id, {
          lastMessage: `📢 Broadcast: ${resolvedMessage.slice(0, 80)}`,
          lastMessageTime: new Date().toISOString(),
          lastMessageFrom: 'bot',
          employeeDepartment: emp.department || conv.employeeDepartment,
          employeeStatus: conv.employeeStatus,
        });
      } catch (err) {
        this.logger.warn(`Could not create inbox conversation for ${recipient.phone}: ${err.message}`);
      }
    }

    this.logger.log(`Broadcast '${bc.name}' (${bc.id}) queued for ${bc.audienceCount} recipients`);
    return bc;
  }

  public async updateDraft(id: string, dto: UpdateDraftDto): Promise<BroadcastEntity> {
    const bc = await this.getBroadcastById(id);
    if (dto.name) bc.name = dto.name;
    if (dto.message) bc.rawMessage = dto.message;
    if (dto.recipientIds) {
      bc.recipientIds = dto.recipientIds;
      bc.audienceCount = dto.recipientIds.length;
    }
    bc.updatedAt = new Date().toISOString();
    return bc;
  }

  public async scheduleBroadcast(id: string, dto: ScheduleBroadcastDto): Promise<BroadcastEntity> {
    const bc = await this.getBroadcastById(id);
    bc.status = 'scheduled';
    bc.scheduledAt = dto.scheduledAt;
    bc.schedulerType = dto.schedulerType || 'INTERVAL';
    bc.scheduleConfig = dto.scheduleConfig;
    bc.type = 'scheduled';
    bc.updatedAt = new Date().toISOString();
    this.eventEmitter.emit('broadcast.queued', new BroadcastQueuedEvent(bc.id, bc.audienceCount));
    return bc;
  }

  public async cancelBroadcast(id: string): Promise<BroadcastEntity> {
    const bc = await this.getBroadcastById(id);
    bc.status = 'cancelled';
    bc.updatedAt = new Date().toISOString();
    return bc;
  }

  public async getBroadcastStatus(id: string): Promise<any> {
    const bc = await this.getBroadcastById(id);
    return {
      id: bc.id,
      name: bc.name,
      status: bc.status,
      audienceCount: bc.audienceCount,
      delivered: bc.delivered,
      read: bc.read,
      failed: bc.failed,
      replied: bc.replied,
      sentAt: bc.sentAt,
      scheduledAt: bc.scheduledAt,
    };
  }

  public async getRecipientStatuses(id: string): Promise<BroadcastRecipient[]> {
    const bc = await this.getBroadcastById(id);
    return bc.recipients || [];
  }
}
