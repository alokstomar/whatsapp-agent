import { HttpException, HttpStatus } from '@nestjs/common';

export class WhatsAppApiException extends HttpException {
  public readonly providerErrorCode?: number;
  public readonly providerErrorType?: string;
  public readonly correlationId?: string;

  constructor(
    message: string,
    status: HttpStatus = HttpStatus.BAD_REQUEST,
    details?: { providerErrorCode?: number; providerErrorType?: string; correlationId?: string },
  ) {
    super(
      {
        statusCode: status,
        error: 'WhatsAppApiException',
        message,
        providerErrorCode: details?.providerErrorCode,
        providerErrorType: details?.providerErrorType,
        correlationId: details?.correlationId,
        timestamp: new Date().toISOString(),
      },
      status,
    );
    this.providerErrorCode = details?.providerErrorCode;
    this.providerErrorType = details?.providerErrorType;
    this.correlationId = details?.correlationId;
  }
}
