import { Injectable } from '@nestjs/common';
import { DatabaseLoggerService } from '../logging/databaseLogger.service';
import type {
  CitacaoLoggerPort,
  LoggerMeta,
} from '../../application/citacao/ports/logger.port';

const DEFAULT_CONTEXT = 'ProcessarCitacaoUseCase';

@Injectable()
export class CitacaoLoggerAdapter implements CitacaoLoggerPort {
  constructor(private readonly logger: DatabaseLoggerService) {
    this.logger.setContext(DEFAULT_CONTEXT);
  }

  log(message: string, meta?: LoggerMeta): void {
    const context = (meta?.context as string) ?? DEFAULT_CONTEXT;
    this.logger.log(message, context, meta ? [meta] : []);
  }

  debug(message: string, meta?: LoggerMeta): void {
    const context = (meta?.context as string) ?? DEFAULT_CONTEXT;
    this.logger.debug?.(message, context, meta ? [meta] : []);
  }

  warn(message: string, meta?: LoggerMeta): void {
    const context = (meta?.context as string) ?? DEFAULT_CONTEXT;
    this.logger.warn(message, context, meta ? [meta] : []);
  }

  error(message: string, meta?: LoggerMeta): void {
    const context = (meta?.context as string) ?? DEFAULT_CONTEXT;
    const trace = meta?.trace as string | undefined;
    this.logger.error(message, trace, context, meta ? [meta] : []);
  }
}
