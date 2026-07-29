import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

export type SchedulerType = 'INTERVAL' | 'MANUAL' | 'FOLLOW_UP';

export interface ScheduleConfig {
  type: SchedulerType;
  interval?: number;
  unit?: 'minutes' | 'hours' | 'days';
  manualTimes?: string[];
  followupDelay?: number;
  followupCount?: number;
  followupTarget?: 'non_replied' | 'everyone';
  businessHoursOnly?: boolean;
  skipWeekends?: boolean;
  preventDuplicates?: boolean;
}

export interface BroadcastEntity {
  id: string;
  name: string;
  type: 'manual' | 'scheduled';
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed';
  message: string;
  recipientIds: string[];
  audienceCount: number;
  delivered: number;
  read: number;
  failed: number;
  replied: number;
  sentAt: string | null;
  scheduledAt: string | null;
  schedulerType?: SchedulerType;
  scheduleConfig?: ScheduleConfig;
}

@Injectable()
export class BroadcastsService {
  private broadcasts: BroadcastEntity[] = [];


  constructor(private readonly eventEmitter: EventEmitter2) {}

  async getAllBroadcasts(): Promise<BroadcastEntity[]> {
    return this.broadcasts;
  }

  async sendBroadcast(dto: {
    name?: string;
    message: string;
    recipientIds: string[];
    schedulerType?: SchedulerType;
    scheduleConfig?: ScheduleConfig;
  }): Promise<BroadcastEntity> {
    const newBc: BroadcastEntity = {
      id: `bc_${Date.now()}`,
      name: dto.name || `Broadcast ${new Date().toLocaleDateString('en-IN')}`,
      type: dto.schedulerType ? 'scheduled' : 'manual',
      status: dto.schedulerType ? 'scheduled' : 'sending',
      message: dto.message,
      recipientIds: dto.recipientIds || [],
      audienceCount: dto.recipientIds?.length || 30,
      delivered: 0,
      read: 0,
      failed: 0,
      replied: 0,
      sentAt: dto.schedulerType ? null : new Date().toISOString(),
      scheduledAt: dto.schedulerType ? new Date(Date.now() + 3600000).toISOString() : null,
      schedulerType: dto.schedulerType,
      scheduleConfig: dto.scheduleConfig,
    };

    this.broadcasts.unshift(newBc);
    this.eventEmitter.emit('broadcast.started', newBc);

    if (!dto.schedulerType) {
      setTimeout(() => {
        newBc.status = 'sent';
        newBc.delivered = newBc.audienceCount;
        newBc.read = Math.floor(newBc.audienceCount * 0.85);
        this.eventEmitter.emit('broadcast.completed', newBc);
      }, 1500);
    }

    return newBc;
  }
}
