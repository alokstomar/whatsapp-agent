export class MessageQueuedEvent {
  constructor(
    public readonly messageId: string,
    public readonly recipientPhone: string,
    public readonly type: string,
    public readonly payload: any,
  ) {}
}

export class MessageSentEvent {
  constructor(
    public readonly messageId: string,
    public readonly recipientPhone: string,
    public readonly provider: string,
    public readonly timestamp: string,
  ) {}
}

export class MessageDeliveredEvent {
  constructor(
    public readonly messageId: string,
    public readonly recipientPhone: string,
    public readonly timestamp: string,
  ) {}
}

export class MessageReadEvent {
  constructor(
    public readonly messageId: string,
    public readonly recipientPhone: string,
    public readonly timestamp: string,
  ) {}
}

export class MessageFailedEvent {
  constructor(
    public readonly messageId: string,
    public readonly recipientPhone: string,
    public readonly errorReason: string,
    public readonly errorCode?: number,
  ) {}
}

export class MediaUploadedEvent {
  constructor(
    public readonly mediaId: string,
    public readonly mimeType: string,
    public readonly provider: string,
  ) {}
}

export class WebhookReceivedEvent {
  constructor(
    public readonly provider: string,
    public readonly payload: any,
    public readonly signature: string,
  ) {}
}
