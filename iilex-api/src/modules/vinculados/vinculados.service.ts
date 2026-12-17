import {
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { GetVinculadoUseCase } from '../../application/vinculados/use-cases/get-vinculado.use-case';
import type { LoggerPort } from '../../application/iilex/core/ports/logger.port';
import { LOGGER_PORT } from '../../application/ports/tokens';
import type { VinculadoDocumentInput } from '../../application/vinculados/dto/get-vinculado.input';
import type { IilexProcessoPort } from '../../application/vinculados/ports/iilex-processo.port';
import { IILEX_PROCESSO_PORT } from '../../application/ports/tokens';

const CONTEXT = 'VinculadosService';

@Injectable()
export class VinculadosService {
  constructor(
    private readonly getVinculadoUseCase: GetVinculadoUseCase,
    @Inject(LOGGER_PORT)
    private readonly logger: LoggerPort,
    @Inject(IILEX_PROCESSO_PORT)
    private readonly iilexProcesso: IilexProcessoPort,
  ) {
    this.logger.log?.('VinculadosService inicializado', CONTEXT, []);
  }

  async getVinculado(idManager: string, document: VinculadoDocumentInput) {
    this.logger.log?.('Iniciando captura de processo vinculado', CONTEXT, [
      { operation: 'getVinculado', idManager, npu: document.N_PROCESSO },
    ]);
    this.logger.debug?.('Documento recebido', CONTEXT, [
      { operation: 'getVinculado', document },
    ]);

    try {
      const output = await this.getVinculadoUseCase.execute({
        idManager,
        document,
      });
      this.logger.log?.('Captura de processo vinculado concluída', CONTEXT, [
        {
          operation: 'getVinculado',
          npu: document.N_PROCESSO,
          success: output.success,
        },
      ]);
      return output;
    } catch (error) {
      const npu = document?.N_PROCESSO ?? 'N/A';
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error?.(
        `Erro ao processar processo vinculado: ${message}`,
        error instanceof Error ? error.stack : undefined,
        CONTEXT,
        [
          {
            operation: 'getVinculado',
            npu,
            idManager,
            detalhesErro: message,
          },
        ],
      );

      throw new InternalServerErrorException(
        `Erro ao processar processo vinculado para processo ${npu}: ${message}`,
      );
    }
  }

  /**
   * Consulta processo no Iilex (mantido para compatibilidade com controller que usa getVinculado com document unificado).
   */
  async queryProcessInIilex(processoId: string) {
    return this.iilexProcesso.queryProcesso(processoId);
  }

  /**
   * Obtém o idtabaux1 baseado na configuração do Iilex.
   */
  async getIdTabAux1(processoJudicial: {
    N_PROCESSO?: string;
    FORMA_RECEBIMENTO?: string;
  }): Promise<string> {
    try {
      this.logger.debug?.('Obtendo idtabaux1', CONTEXT, [
        {
          operation: 'getIdTabAux1',
          npu: processoJudicial.N_PROCESSO,
          formaRecebimento: processoJudicial.FORMA_RECEBIMENTO ?? 'PADRAO',
        },
      ]);

      const result = await this.iilexProcesso.getInfoByConfiguration(
        1,
        'judicial',
        'idtabaux1',
        processoJudicial.FORMA_RECEBIMENTO ?? 'PADRAO',
      );

      const idTabAux1 = result.found
        ? String(result.id)
        : (result as { found: false; value: string }).value;

      this.logger.debug?.('idtabaux1 obtido', CONTEXT, [
        {
          operation: 'getIdTabAux1',
          npu: processoJudicial.N_PROCESSO,
          idTabAux1: idTabAux1 ?? 'vazio',
        },
      ]);

      return idTabAux1 ?? '';
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn?.(`Erro ao obter idtabaux1: ${message}`, CONTEXT, [
        {
          operation: 'getIdTabAux1',
          npu: processoJudicial.N_PROCESSO,
          detalhesErro: message,
        },
      ]);
      return '';
    }
  }
}
