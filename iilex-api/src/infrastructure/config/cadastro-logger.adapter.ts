import { Injectable } from '@nestjs/common';
import { CadastroLoggerPort } from '../../application/cadastro/ports/cadastro-logger';
import { DatabaseLoggerService } from '../logging/databaseLogger.service';

/**
 * Adapter que implementa CadastroLoggerPort delegando para DatabaseLoggerService.
 * O contexto é passado em cada chamada de log pelo use case (ex.: this.constructor.name).
 */
@Injectable()
export class CadastroLoggerAdapter implements CadastroLoggerPort {
  constructor(private readonly db: DatabaseLoggerService) {
    this.db.setContext('CadastroService');
  }

  log(message: any, context?: string, ...optionalParams: any[]): void {
    this.db.log(message, context, ...optionalParams);
  }

  error(
    message: any,
    trace?: string,
    context?: string,
    ...optionalParams: any[]
  ): void {
    this.db.error(message, trace, context, ...optionalParams);
  }

  warn(message: any, context?: string, ...optionalParams: any[]): void {
    this.db.warn(message, context, ...optionalParams);
  }

  debug(message: any, context?: string, ...optionalParams: any[]): void {
    this.db.debug?.(message, context, ...optionalParams);
  }
}
