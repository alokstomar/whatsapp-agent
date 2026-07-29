export class JobQueuedEvent {
  constructor(
    public readonly jobId: string,
    public readonly queueName: string,
    public readonly recipientPhone: string,
  ) {}
}

export class JobStartedEvent {
  constructor(
    public readonly jobId: string,
    public readonly queueName: string,
    public readonly attempt: number,
  ) {}
}

export class JobCompletedEvent {
  constructor(
    public readonly jobId: string,
    public readonly providerMessageId: string,
    public readonly durationMs: number,
  ) {}
}

export class JobFailedEvent {
  constructor(
    public readonly jobId: string,
    public readonly errorReason: string,
    public readonly isPermanent: boolean,
  ) {}
}

export class RetryScheduledEvent {
  constructor(
    public readonly jobId: string,
    public readonly attempt: number,
    public readonly nextAttemptAt: string,
  ) {}
}

export class DeadLetterCreatedEvent {
  constructor(
    public readonly jobId: string,
    public readonly recipientPhone: string,
    public readonly finalError: string,
  ) {}
}
