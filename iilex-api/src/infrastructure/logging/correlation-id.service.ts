import { Injectable, Scope } from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';

/**
 * Contexto de requisição que contém informações de rastreamento
 */
interface RequestContext {
  correlationId: string;
  idDocumentoOrigem?: number | string;
  npu?: string;
}

/**
 * Serviço para gerenciar Correlation IDs e contexto de documento usando AsyncLocalStorage
 * Permite que o correlationId, idDocumentoOrigem e npu sejam acessados em qualquer lugar do código
 * sem precisar passar como parâmetro através de todos os métodos
 */
@Injectable({ scope: Scope.DEFAULT })
export class CorrelationIdService {
  private readonly asyncLocalStorage = new AsyncLocalStorage<RequestContext>();

  /**
   * Executa uma função com um correlationId no contexto
   * @param correlationId - O correlation ID a ser usado no contexto
   * @param fn - Função a ser executada com o correlationId no contexto
   */
  run<T>(correlationId: string, fn: () => T): T {
    return this.asyncLocalStorage.run({ correlationId }, fn);
  }

  /**
   * Executa uma função com contexto completo (correlationId, idDocumentoOrigem, npu)
   * @param context - Contexto completo da requisição
   * @param fn - Função a ser executada com o contexto
   */
  runWithContext<T>(context: RequestContext, fn: () => T): T {
    return this.asyncLocalStorage.run(context, fn);
  }

  /**
   * Define o contexto completo da requisição
   * @param context - Contexto completo da requisição
   */
  setContext(context: RequestContext): void {
    this.asyncLocalStorage.enterWith(context);
  }

  /**
   * Atualiza apenas o idDocumentoOrigem e npu no contexto atual
   * @param idDocumentoOrigem - ID do documento origem
   * @param npu - NPU do processo
   */
  setDocumentContext(idDocumentoOrigem?: number | string, npu?: string): void {
    const currentContext = this.asyncLocalStorage.getStore();
    if (currentContext) {
      // Atualizar contexto existente
      currentContext.idDocumentoOrigem = idDocumentoOrigem;
      currentContext.npu = npu;
    } else {
      // Se não há contexto, criar um novo
      // Se for chamado diretamente (ex: cron job), gerar um correlationId temporário
      const correlationId = `internal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      this.asyncLocalStorage.enterWith({
        correlationId,
        idDocumentoOrigem,
        npu,
      });
    }
  }

  /**
   * Obtém o correlationId do contexto atual
   * @returns O correlationId se estiver no contexto, undefined caso contrário
   */
  getCorrelationId(): string | undefined {
    return this.asyncLocalStorage.getStore()?.correlationId;
  }

  /**
   * Obtém o idDocumentoOrigem do contexto atual
   * @returns O idDocumentoOrigem se estiver no contexto, undefined caso contrário
   */
  getIdDocumentoOrigem(): number | string | undefined {
    return this.asyncLocalStorage.getStore()?.idDocumentoOrigem;
  }

  /**
   * Obtém o npu do contexto atual
   * @returns O npu se estiver no contexto, undefined caso contrário
   */
  getNpu(): string | undefined {
    return this.asyncLocalStorage.getStore()?.npu;
  }

  /**
   * Obtém todo o contexto atual
   * @returns O contexto completo se estiver disponível, undefined caso contrário
   */
  getContext(): RequestContext | undefined {
    return this.asyncLocalStorage.getStore();
  }
}
