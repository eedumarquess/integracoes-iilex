import { BadRequestException, Injectable } from '@nestjs/common';
import { ProcessoApiData } from 'src/domain/processo/processo.interface';
import { GetPastaIILEXUseCase } from '../../application/agenda/use-cases/get-pasta-iilex.use-case';
import { SendAgendaAutomatizationUseCase } from '../../application/agenda/use-cases/send-agenda-automatization.use-case';
import { PastaIILEXNotFoundError } from '../../application/agenda/errors/pasta-iilex-not-found.error';

@Injectable()
export class AgendaService {
  constructor(
    private readonly sendAgendaAutomatizationUseCase: SendAgendaAutomatizationUseCase,
    private readonly getPastaIILEXUseCase: GetPastaIILEXUseCase,
  ) {}

  async getPastaIILEX(processo: ProcessoApiData) {
    try {
      return await this.getPastaIILEXUseCase.execute(processo);
    } catch (error) {
      if (error instanceof PastaIILEXNotFoundError) {
        throw new BadRequestException(error.message);
      }

      throw new BadRequestException(
        `Erro ao capturar a pasta IILEX para o processo ${processo.texto1}`,
      );
    }
  }

  async sendAgendaAutomatization(idprocesso: any, processo: ProcessoApiData) {
    try {
      await this.sendAgendaAutomatizationUseCase.execute({
        idprocesso: String(idprocesso),
        processo,
      });
    } catch {
      throw new BadRequestException('Erro ao configurar a automação da agenda');
    }
  }
}
