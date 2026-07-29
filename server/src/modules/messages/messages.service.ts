import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

export interface MessageEntity {
  id: string;
  conversationId: string;
  from: 'employee' | 'boss' | 'bot';
  type: 'text' | 'image' | 'document' | 'audio' | 'template' | 'sticker';
  text?: string;
  mediaUrl?: string;
  mediaName?: string;
  mediaSize?: number;
  timestamp: string;
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  reactions?: { emoji: string; from: 'boss' | 'employee' }[];
}

@Injectable()
export class MessagesService {
  private messagesMap: Record<string, MessageEntity[]> = {};

  constructor(private readonly eventEmitter: EventEmitter2) {}

  async getMessagesByConversationId(conversationId: string): Promise<MessageEntity[]> {
    return this.messagesMap[conversationId] || [];
  }

  async addMessageForConversation(conversationId: string, msg: Partial<MessageEntity>): Promise<MessageEntity> {
    if (!this.messagesMap[conversationId]) {
      this.messagesMap[conversationId] = [];
    }

    const newMsg: MessageEntity = {
      id: msg.id || `msg_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      conversationId,
      from: msg.from || 'bot',
      type: msg.type || 'text',
      text: msg.text || '',
      timestamp: msg.timestamp || new Date().toISOString(),
      status: msg.status || 'delivered',
      reactions: msg.reactions || [],
    };

    this.messagesMap[conversationId].push(newMsg);
    return newMsg;
  }

  async sendBossMessage(conversationId: string, text: string): Promise<MessageEntity> {
    const newMsg: MessageEntity = {
      id: `msg_${Date.now()}`,
      conversationId,
      from: 'boss',
      type: 'text',
      text,
      timestamp: new Date().toISOString(),
      status: 'sent',
      reactions: [],
    };

    if (!this.messagesMap[conversationId]) {
      this.messagesMap[conversationId] = [];
    }

    this.messagesMap[conversationId].push(newMsg);

    // Emit Domain Event for Outgoing Message Pipeline
    this.eventEmitter.emit('message.sent', { conversationId, message: newMsg });

    // Simulate Meta API Delivery Tick Update
    setTimeout(() => {
      newMsg.status = 'delivered';
      this.eventEmitter.emit('message.status_updated', { messageId: newMsg.id, status: 'delivered' });
    }, 1000);

    return newMsg;
  }

  async addReaction(messageId: string, emoji: string) {
    for (const msgs of Object.values(this.messagesMap)) {
      const msg = msgs.find((m) => m.id === messageId);
      if (msg) {
        if (!msg.reactions) msg.reactions = [];
        msg.reactions.push({ emoji, from: 'boss' });
        this.eventEmitter.emit('message.reaction_added', { messageId, emoji });
        return msg;
      }
    }
    return { id: messageId, emoji, status: 'added' };
  }
}
