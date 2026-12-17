import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { randomUUID } from 'crypto';
import { Request } from 'express';
import { CorrelationIdService } from './correlation-id.service';

/**
 * Interceptor para gerenciar Correlation IDs nas requisições HTTP
 *
 * Extrai o correlationId do header 'x-correlation-id' se presente,
 * ou gera um novo UUID se não estiver presente.
 * O correlationId é adicionado ao objeto request e ao contexto AsyncLocalStorage
 * para ser usado pelos serviços durante o processamento.
 */
@Injectable()
export class CorrelationIdInterceptor implements NestInterceptor {
  constructor(private readonly correlationIdService: CorrelationIdService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();

    // Extrair correlationId do header ou gerar novo
    const correlationId =
      (request.headers['x-correlation-id'] as string) || randomUUID();

    // Adicionar ao request para uso pelos serviços
    (request as any).correlationId = correlationId;

    // Adicionar ao header de resposta para rastreabilidade
    const response = context.switchToHttp().getResponse();
    response.setHeader('x-correlation-id', correlationId);

    // Executar o handler com o contexto completo no AsyncLocalStorage
    return this.correlationIdService.runWithContext({ correlationId }, () => {
      return next.handle();
    });
  }
}
