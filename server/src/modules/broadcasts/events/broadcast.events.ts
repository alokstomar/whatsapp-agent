export class BroadcastCreatedEvent {
  constructor(
    public readonly broadcastId: string,
    public readonly name: string,
    public readonly audienceCount: number,
  ) {}
}

export class BroadcastQueuedEvent {
  constructor(
    public readonly broadcastId: string,
    public readonly recipientCount: number,
  ) {}
}

export class BroadcastStartedEvent {
  constructor(
    public readonly broadcastId: string,
    public readonly startedAt: string,
  ) {}
}

export class RecipientSentEvent {
  constructor(
    public readonly broadcastId: string,
    public readonly recipientId: string,
    public readonly phone: string,
    public readonly providerMessageId: string,
  ) {}
}

export class RecipientFailedEvent {
  constructor(
    public readonly broadcastId: string,
    public readonly recipientId: string,
    public readonly phone: string,
    public readonly errorReason: string,
  ) {}
}

export class BroadcastCompletedEvent {
  constructor(
    public readonly broadcastId: string,
    public readonly total: number,
    public readonly delivered: number,
    public readonly failed: number,
  ) {}
}
