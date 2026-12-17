import type { LoggerPort } from '../../iilex/core/ports/logger.port';
import type { AgendaIilexGateway } from '../ports/agenda-iilex.gateway';
import type { SendAgendaAutomatizationInput } from '../dtos/agenda.dtos';
import { AGENDA_CONFIGS } from '../domain/agenda-config';
import { GetPastaIILEXUseCase } from './get-pasta-iilex.use-case';

const CONTEXT = 'SendAgendaAutomatizationUseCase';

export class SendAgendaAutomatizationUseCase {
  constructor(
    private readonly gateway: AgendaIilexGateway,
    private readonly getPastaIILEX: GetPastaIILEXUseCase,
    private readonly logger?: LoggerPort,
  ) {}

  async execute(input: SendAgendaAutomatizationInput): Promise<void> {
    const { idprocesso, processo } = input;

    this.logger?.log('Iniciando automação de agenda', CONTEXT, [
      {
        operation: 'sendAgendaAutomatization',
        idprocesso,
        npu: processo.texto1,
        idtabaux2: processo.idtabaux2,
        idtabaux16: processo.idtabaux16,
      },
    ]);

    const config = AGENDA_CONFIGS.find(
      (item) =>
        item.idtabaux2 === processo.idtabaux2 &&
        item.idtabaux16 === processo.idtabaux16,
    );

    if (!config) {
      this.logger?.debug?.(
        'Configuração de agenda não encontrada para o processo',
        CONTEXT,
        [
          {
            operation: 'sendAgendaAutomatization',
            idprocesso,
            npu: processo.texto1,
            idtabaux2: processo.idtabaux2,
            idtabaux16: processo.idtabaux16,
          },
        ],
      );
      return;
    }

    const isProcessoTrabalhista = processo.idtabaux16 === '3';

    if (isProcessoTrabalhista) {
      await this.sendAgenda(idprocesso, processo, true);
    } else {
      await this.sendAgenda(idprocesso, processo, false);
      await this.sendAgenda(idprocesso, processo, true);
    }

    this.logger?.log('Automação de agenda concluída', CONTEXT, [
      {
        operation: 'sendAgendaAutomatization',
        idprocesso,
        npu: processo.texto1,
        nomeAgenda: config.nome,
      },
    ]);
  }

  private async sendAgenda(
    idprocesso: string,
    processo: SendAgendaAutomatizationInput['processo'],
    isTrabalhista: boolean,
  ): Promise<void> {
    const pastaIilex = await this.getPastaIILEX.execute(processo);

    await this.gateway.insertAgenda({
      pastaIilex,
      idprocesso,
      processo,
      isTrabalhista,
    });
  }
}
