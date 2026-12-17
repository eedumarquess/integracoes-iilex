import type { LoggerPort } from '../../iilex/core/ports/logger.port';
import type { AgendaIilexGateway } from '../ports/agenda-iilex.gateway';
import type {
  PastaIILEXOutput,
  ProcessoAgendaInput,
} from '../dtos/agenda.dtos';
import { PastaIILEXNotFoundError } from '../errors/pasta-iilex-not-found.error';

const CONTEXT = 'GetPastaIILEXUseCase';

export class GetPastaIILEXUseCase {
  constructor(
    private readonly gateway: AgendaIilexGateway,
    private readonly logger?: LoggerPort,
  ) {}

  async execute(processo: ProcessoAgendaInput): Promise<PastaIILEXOutput> {
    this.logger?.log('Buscando pasta IILEX', CONTEXT, [
      {
        operation: 'getPastaIILEX',
        npu: processo.texto1,
        idtabaux2: processo.idtabaux2,
      },
    ]);

    try {
      const resultado = await this.gateway.queryPastaIILEX(processo);

      if (!resultado?.pasta_iilex) {
        this.logger?.warn?.('Pasta IILEX não encontrada', CONTEXT, [
          { operation: 'getPastaIILEX', npu: processo.texto1 },
        ]);
        throw new PastaIILEXNotFoundError(processo.texto1);
      }

      const responsavelExterno = resultado.responsavel_externo ?? '';
      let responsavelId = '';

      if (processo.idtabaux2 === '12' || processo.idtabaux2 === '13') {
        responsavelId = '84';
      } else if (responsavelExterno === 'danielle.batista') {
        responsavelId = '26';
      } else if (responsavelExterno === 'maria.chave') {
        responsavelId = '84';
      } else if (responsavelExterno === 'carina.rech') {
        responsavelId = '75';
      } else if (responsavelExterno === 'pedro.vaz') {
        responsavelId = '25';
      }

      this.logger?.log('Pasta IILEX encontrada', CONTEXT, [
        {
          operation: 'getPastaIILEX',
          npu: processo.texto1,
          pasta_iilex: resultado.pasta_iilex,
          responsavel_externo: responsavelId,
          responsavelExterno,
        },
      ]);

      return {
        pasta_iilex: resultado.pasta_iilex,
        responsavel_externo: responsavelId,
      };
    } catch (error) {
      if (error instanceof PastaIILEXNotFoundError) {
        throw error;
      }

      const message = error instanceof Error ? error.message : String(error);
      this.logger?.error?.(
        `Erro ao capturar a pasta IILEX: ${message}`,
        error instanceof Error ? error.stack : undefined,
        CONTEXT,
        [
          {
            operation: 'getPastaIILEX',
            npu: processo.texto1,
          },
        ],
      );
      throw error;
    }
  }
}
