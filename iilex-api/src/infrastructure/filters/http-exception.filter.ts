import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { DatabaseLoggerService } from '../logging/databaseLogger.service';
import {
  InvalidParteTypeError,
  NoDefendantRegisteredError,
  RegisterDefendantFailedError,
} from '../../application/cadastro/errors';

@Catch()
@Injectable()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: DatabaseLoggerService) {
    this.logger.setContext('HttpExceptionFilter');
  }

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status: number;
    let message: string;

    if (exception instanceof InvalidParteTypeError) {
      status = HttpStatus.BAD_REQUEST;
      message = exception.message;
    } else if (exception instanceof NoDefendantRegisteredError) {
      status = HttpStatus.UNPROCESSABLE_ENTITY;
      message = exception.message;
    } else if (exception instanceof RegisterDefendantFailedError) {
      status = HttpStatus.BAD_GATEWAY;
      message = exception.message;
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      message =
        typeof exceptionResponse === 'string'
          ? exceptionResponse
          : (exceptionResponse as any).message || 'Internal server error';
    } else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      message = 'Internal server error';
    }

    const logLevel = status >= 500 ? 'error' : 'warn';
    const logMessage = `HTTP Exception: ${status} - ${message}`;
    const correlationId = (request as any).correlationId;

    if (logLevel === 'error') {
      const stack =
        exception instanceof Error
          ? exception instanceof RegisterDefendantFailedError && exception.cause
            ? (exception.cause.stack ?? exception.stack)
            : exception.stack
          : undefined;
      this.logger.error(logMessage, stack, undefined, [
        {
          operation: 'http_exception',
          correlationId,
          status,
          message,
          path: request.url,
          method: request.method,
          exceptionType: exception?.constructor?.name,
        },
      ]);
    } else {
      this.logger.warn(logMessage, undefined, [
        {
          operation: 'http_exception',
          correlationId,
          message,
          path: request.url,
          method: request.method,
        },
      ]);
    }

    response.status(status).json({
      statusCode: status,
      message: message,
    });
  }
}
