import { Injectable } from '@nestjs/common';
import { LoggerPort } from '../../../application/iilex/core/ports/logger.port';
import { DatabaseLoggerService } from '../../logging/databaseLogger.service';

@Injectable()
export class DatabaseLoggerAdapter implements LoggerPort {
  constructor(private readonly logger: DatabaseLoggerService) {}

  log(message: string, context?: string, meta?: any[]): void {
    this.logger.log(message, context, meta);
  }

  warn(message: string, context?: string, meta?: any[]): void {
    this.logger.warn(message, context, meta);
  }

  error(message: string, trace?: string, context?: string, meta?: any[]): void {
    this.logger.error(message, trace, context, meta);
  }

  debug(message: string, context?: string, meta?: any[]): void {
    this.logger.debug(message, context, meta);
  }

  verbose(message: string, context?: string, meta?: any[]): void {
    this.logger.verbose?.(message, context, meta);
  }
}
