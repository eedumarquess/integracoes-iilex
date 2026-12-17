import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import {
  ProcessoVinculadoStatusPort,
  ProcessoVinculadoStatusPayload,
} from '../../../application/vinculados/ports/processo-vinculado-status.port';
import type { LoggerPort } from '../../../application/iilex/core/ports/logger.port';
import { LOGGER_PORT } from '../../../application/ports/tokens';

const CONTEXT = 'ProcessoVinculadoStatusAdapter';

@Injectable()
export class ProcessoVinculadoStatusAdapter
  implements ProcessoVinculadoStatusPort
{
  constructor(
    private readonly configService: ConfigService,
    @Inject(LOGGER_PORT)
    private readonly logger: LoggerPort,
  ) {}

  async updateStatus(payload: ProcessoVinculadoStatusPayload): Promise<void> {
    const baseUrl = this.configService.get<string>('ACME_ORCHESTRATOR_URL');
    const url = baseUrl ? `${baseUrl}/processo-vinculado` : '';

    if (!url) {
      this.logger.warn(
        'ACME_ORCHESTRATOR_URL não configurada; ignorando updateStatus',
        CONTEXT,
        [{ operation: 'updateStatus', payload }],
      );
      return;
    }

    try {
      this.logger.debug?.('Atualizando status via HTTP', CONTEXT, [
        {
          operation: 'updateStatus',
          npu: payload.processoOriginalId,
          status: payload.status,
          url,
        },
      ]);

      const response = await axios.post(url, payload);

      this.logger.log('Status atualizado via HTTP', CONTEXT, [
        {
          operation: 'updateStatus',
          npu: payload.processoOriginalId,
          status: payload.status,
          responseStatus: response.status,
        },
      ]);
    } catch (httpError: unknown) {
      const err = httpError as {
        message?: string;
        stack?: string;
        code?: string;
        response?: { status?: number; data?: unknown };
      };
      this.logger.error(
        `Erro ao atualizar status via HTTP: ${err.message ?? String(httpError)}`,
        err.stack,
        CONTEXT,
        [
          {
            operation: 'updateStatus',
            npu: payload.processoOriginalId,
            status: payload.status,
            codigoErro: err.code,
            detalhesErro: err.message,
            responseStatus: err.response?.status,
            responseData: err.response?.data,
          },
        ],
      );
      // Não propaga: fluxo continua (comportamento atual)
    }
  }
}
