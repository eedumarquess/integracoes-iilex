export interface IntegrationIilexErrorMetadata {
  npu?: string;
  operation?: string;
  [key: string]: unknown;
}

export class IntegrationIilexError extends Error {
  readonly cause?: Error;
  readonly metadata?: IntegrationIilexErrorMetadata;

  constructor(
    message: string,
    options?: { cause?: Error; metadata?: IntegrationIilexErrorMetadata },
  ) {
    super(message);
    this.name = 'IntegrationIilexError';
    this.cause = options?.cause;
    this.metadata = options?.metadata;
    Object.setPrototypeOf(this, IntegrationIilexError.prototype);
  }
}
