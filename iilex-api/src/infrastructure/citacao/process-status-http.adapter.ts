import { Injectable, Inject } from '@nestjs/common';
import axios from 'axios';
import type {
  ProcessStatusPort,
  UpdateStatusParams,
} from '../../application/citacao/ports/process-status.port';
import type { CitacaoConfigPort } from '../../application/citacao/ports/citacao-config.port';
import type { CitacaoLoggerPort } from '../../application/citacao/ports/logger.port';
import {
  CITACAO_CONFIG_PORT,
  CITACAO_LOGGER_PORT,
} from '../../application/ports/tokens';

const CONTEXT = 'ProcessStatusHttpAdapter';

/**
 * Adapter que atualiza status do processo via HTTP.
 * Não derruba o fluxo: erros são logados e não relançados.
 */
@Injectable()
export class ProcessStatusHttpAdapter implements ProcessStatusPort {
  constructor(
    @Inject(CITACAO_CONFIG_PORT)
    private readonly config: CitacaoConfigPort,
    @Inject(CITACAO_LOGGER_PORT)
    private readonly logger: CitacaoLoggerPort,
  ) {}

  async updateStatus(params: UpdateStatusParams): Promise<void> {
    try {
      const baseUrl = this.config.getAcmeOrchestratorUrl();
      const url = baseUrl ? `${baseUrl.replace(/\/$/, '')}/citacao` : '';
      if (!url) {
        this.logger.warn?.(
          'ACME_ORCHESTRATOR_URL não configurada, pulando atualização de status',
          {
            context: CONTEXT,
            op: 'updateProcessStatus',
            processoId: params.processoId,
            status: params.status,
          },
        );
        return;
      }
      this.logger.debug?.('Atualizando status via HTTP', {
        context: CONTEXT,
        op: 'updateProcessStatus',
        npu: params.processoId,
        status: params.status,
        url,
      });
      const response = await axios.post(url, {
        processoId: params.processoId,
        dataRecebimento: params.dataRecebimento,
        formaRecebimento: params.formaRecebimento,
        status: params.status,
      });
      this.logger.log('Status atualizado via HTTP', {
        context: CONTEXT,
        op: 'updateProcessStatus',
        npu: params.processoId,
        status: params.status,
        responseStatus: response.status,
      });
    } catch (httpError: unknown) {
      const err = httpError as {
        message?: string;
        stack?: string;
        code?: string;
      };
      this.logger.error?.(
        `Erro ao atualizar status via HTTP: ${err.message ?? String(httpError)}`,
        {
          context: CONTEXT,
          op: 'updateProcessStatus',
          npu: params.processoId,
          status: params.status,
          codigoErro: err.code,
          detalhesErro: err.message,
          trace: err.stack,
        },
      );
    }
  }
}
