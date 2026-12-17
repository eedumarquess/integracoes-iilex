import {
  BadRequestException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import {
  DocumentNotFoundError,
  DocumentParseError,
  DocumentValidationError,
  LockAcquisitionError,
  ProcessAlreadyExistsError,
} from '../../application/acme/errors';
import { SendDocumentToIilexUseCase } from '../../application/acme/use-cases/send-document-to-iilex.use-case';
import { DatabaseLoggerService } from '../../infrastructure/logging/databaseLogger.service';
import { CorrelationIdService } from '../../infrastructure/logging/correlation-id.service';

@Injectable()
export class AcmeService {
  private readonly fallbackLogger = new Logger(AcmeService.name);

  constructor(
    private readonly sendDocumentToIilexUseCase: SendDocumentToIilexUseCase,
    private readonly logger: DatabaseLoggerService,
    private readonly correlationIdService: CorrelationIdService,
  ) {
    if (this.logger && typeof this.logger.setContext === 'function') {
      this.logger.setContext('AcmeService');
    }
  }

  async sendDocumentToIilex(idDocumento: string) {
    this.correlationIdService.setDocumentContext(idDocumento);

    try {
      const result = await this.sendDocumentToIilexUseCase.execute({
        idDocumento,
      });

      if (result?.npu) {
        this.correlationIdService.setDocumentContext(
          idDocumento,
          String(result.npu),
        );
      }

      return result;
    } catch (error) {
      throw this.mapError(error);
    }
  }

  async cleanupOrphanedLocks(): Promise<void> {
    await this.sendDocumentToIilexUseCase.cleanupOrphanedLocks();
  }

  private mapError(error: unknown): Error {
    if (error instanceof HttpException) {
      return error;
    }

    if (
      error instanceof DocumentNotFoundError ||
      error instanceof DocumentValidationError ||
      error instanceof ProcessAlreadyExistsError ||
      error instanceof LockAcquisitionError
    ) {
      return new BadRequestException(error.message);
    }

    if (error instanceof DocumentParseError) {
      return new InternalServerErrorException(error.message);
    }

    const message = error instanceof Error ? error.message : String(error);

    if (this.logger?.error) {
      this.logger.error(
        message,
        error instanceof Error ? error.stack : undefined,
        'AcmeService',
      );
    } else {
      this.fallbackLogger.error(message);
    }

    return new InternalServerErrorException(message);
  }
}
