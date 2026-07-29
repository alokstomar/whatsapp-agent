import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ConversationsGateway } from './conversations.gateway';
import { NormalizedInboundMessage, NormalizedStatusUpdate } from '../whatsapp/webhooks/webhook-normalizer.service';

export interface ConversationEntity {
  id: string;
  employeeId: string;
  employeeName: string;
  employeePhone: string;
  employeeDepartment: string;
  employeePhoto: string | null;
  employeeStatus: 'online' | 'offline' | 'away' | 'busy';
  status: 'open' | 'resolved' | 'pending' | 'archived';
  lastMessage: string;
  lastMessageTime: string;
  lastMessageFrom: 'employee' | 'boss' | 'bot';
  unreadCount: number;
  aiStatus: 'active' | 'paused';
  automationEnabled: boolean;
  isPinned: boolean;
  tags: string[];
  notes: { id: string; text: string; createdAt: string }[];
  version: number;
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class ConversationsService {
  private conversations: ConversationEntity[] = [];


  constructor(
    private readonly eventEmitter: EventEmitter2,
    private readonly conversationsGateway: ConversationsGateway,
  ) {}

  async getConversations(filter?: string, search?: string) {
    let list = [...this.conversations];

    if (filter === 'unread') list = list.filter((c) => c.unreadCount > 0);
    if (filter === 'pending') list = list.filter((c) => c.status === 'pending');
    if (filter === 'resolved') list = list.filter((c) => c.status === 'resolved');

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (c) =>
          c.employeeName.toLowerCase().includes(q) ||
          c.lastMessage.toLowerCase().includes(q) ||
          c.employeeDepartment.toLowerCase().includes(q)
      );
    }

    return list;
  }

  async getConversationById(id: string) {
    const conv = this.conversations.find((c) => c.id === id);
    if (!conv) throw new NotFoundException(`Conversation ${id} not found`);
    return conv;
  }

  async findOrCreateByPhone(senderPhone: string, senderName?: string): Promise<ConversationEntity> {
    const cleanPhone = senderPhone.replace(/\D/g, '');
    let conv = this.conversations.find(
      (c) => c.employeePhone.replace(/\D/g, '') === cleanPhone,
    );

    if (!conv) {
      conv = {
        id: `conv_${Date.now()}`,
        employeeId: `emp_wa_${Date.now()}`,
        employeeName: senderName || 'WhatsApp Contact',
        employeePhone: senderPhone,
        employeeDepartment: 'External',
        employeePhoto: null,
        employeeStatus: 'online',
        status: 'open',
        lastMessage: '',
        lastMessageTime: new Date().toISOString(),
        lastMessageFrom: 'employee',
        unreadCount: 0,
        aiStatus: 'active',
        automationEnabled: true,
        isPinned: false,
        tags: ['inbound', 'whatsapp'],
        notes: [],
        version: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.conversations.unshift(conv);
      this.conversationsGateway.notifyConversationCreated(conv);
      this.eventEmitter.emit('conversation.created', conv);
    }

    return conv;
  }

  async handleInboundMessage(normalized: NormalizedInboundMessage): Promise<ConversationEntity> {
    const conv = await this.findOrCreateByPhone(normalized.senderPhone, normalized.senderName);

    conv.lastMessage = normalized.content || `[${normalized.type.toUpperCase()}]`;
    conv.lastMessageTime = normalized.timestamp;
    conv.lastMessageFrom = 'employee';
    conv.unreadCount += 1;
    conv.updatedAt = new Date().toISOString();

    const createdMsg = {
      id: `msg_${Date.now()}`,
      providerMessageId: normalized.providerMessageId,
      conversationId: conv.id,
      from: 'employee',
      type: normalized.type,
      text: normalized.content,
      mediaUrl: normalized.media?.url,
      timestamp: normalized.timestamp,
      status: 'delivered',
    };

    // Emit Real-Time Socket.IO Notification
    this.conversationsGateway.notifyMessageReceived({
      conversationId: conv.id,
      message: createdMsg,
    });

    this.eventEmitter.emit('message.received', { conversationId: conv.id, message: createdMsg });
    return conv;
  }

  async handleStatusUpdate(update: NormalizedStatusUpdate) {
    this.conversationsGateway.notifyMessageUpdated({
      messageId: update.providerMessageId,
      status: update.status,
    });

    this.eventEmitter.emit('message.status_updated', update);
  }

  async updateConversation(id: string, updates: Partial<ConversationEntity>) {
    const idx = this.conversations.findIndex((c) => c.id === id);
    if (idx === -1) throw new NotFoundException(`Conversation ${id} not found`);

    const current = this.conversations[idx];
    const updated: ConversationEntity = {
      ...current,
      ...updates,
      version: current.version + 1,
      updatedAt: new Date().toISOString(),
    };

    this.conversations[idx] = updated;

    // Notify inbox clients in real-time
    this.conversationsGateway.notifyConversationUpdated(updated);

    return updated;
  }

  async markAsRead(id: string) {
    const conv = await this.getConversationById(id);
    conv.unreadCount = 0;
    this.conversationsGateway.notifyMessageRead({ conversationId: id });
    return conv;
  }

  async addNote(conversationId: string, text: string) {
    const conv = await this.getConversationById(conversationId);
    const note = {
      id: `note_${Date.now()}`,
      text,
      createdAt: new Date().toISOString(),
    };
    conv.notes.push(note);
    return note;
  }
}
