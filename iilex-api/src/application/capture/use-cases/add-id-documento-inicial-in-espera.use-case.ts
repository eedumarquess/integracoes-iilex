import { Inject, Injectable } from '@nestjs/common';
import { IProcessoEsperaGateway } from '../ports/processo-espera.gateway';
import { PROCESSO_ESPERA_GATEWAY } from '../../ports/tokens';

@Injectable()
export class AddIdDocumentoInicialInEsperaUseCase {
  constructor(
    @Inject(PROCESSO_ESPERA_GATEWAY)
    private readonly processoEsperaGateway: IProcessoEsperaGateway,
  ) {}

  async execute(idManagerInicial: string, processoNpu: string): Promise<void> {
    await this.processoEsperaGateway.addIdDocumentoInicialInEspera(
      idManagerInicial,
      processoNpu,
    );
  }
}
