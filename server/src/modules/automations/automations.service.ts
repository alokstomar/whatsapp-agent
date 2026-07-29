import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

export interface AutomationEntity {
  id: string;
  name: string;
  description: string;
  triggerType: 'schedule' | 'keyword' | 'inactivity' | 'date_field';
  frequency: 'daily' | 'weekly' | 'monthly' | 'custom';
  scheduleTime: string;
  message: string;
  recipientIds: string[];
  status: 'active' | 'paused' | 'draft';
  lastRunAt: string | null;
  nextRunAt: string | null;
  executionCount: number;
  successRate: number;
  failureCount: number;
}

@Injectable()
export class AutomationsService {
  private automations: AutomationEntity[] = [];


  constructor(private readonly eventEmitter: EventEmitter2) {}

  async getAllAutomations(): Promise<AutomationEntity[]> {
    return this.automations;
  }

  async toggleAutomation(id: string): Promise<AutomationEntity | null> {
    const auto = this.automations.find((a) => a.id === id);
    if (auto) {
      auto.status = auto.status === 'active' ? 'paused' : 'active';
      this.eventEmitter.emit('automation.toggled', { id, status: auto.status });
      return auto;
    }
    return null;
  }

  async createAutomation(dto: Partial<AutomationEntity>): Promise<AutomationEntity> {
    const newAuto: AutomationEntity = {
      id: `auto_${Date.now()}`,
      name: dto.name || 'New Automation Workflow',
      description: dto.description || 'Custom workflow trigger',
      triggerType: dto.triggerType || 'schedule',
      frequency: dto.frequency || 'daily',
      scheduleTime: dto.scheduleTime || '09:00',
      message: dto.message || 'Workflow message notification',
      recipientIds: dto.recipientIds || [],
      status: 'active',
      lastRunAt: null,
      nextRunAt: new Date(Date.now() + 86400000).toISOString(),
      executionCount: 0,
      successRate: 100.0,
      failureCount: 0,
    };
    this.automations.unshift(newAuto);
    this.eventEmitter.emit('automation.created', newAuto);
    return newAuto;
  }
}
