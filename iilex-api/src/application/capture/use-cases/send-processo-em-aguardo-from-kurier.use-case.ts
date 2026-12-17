import { Inject, Injectable } from '@nestjs/common';
import { IProcessoEsperaGateway } from '../ports/processo-espera.gateway';
import { PROCESSO_ESPERA_GATEWAY } from '../../ports/tokens';

@Injectable()
export class SendProcessoEmAguardoFromKurierUseCase {
  constructor(
    @Inject(PROCESSO_ESPERA_GATEWAY)
    private readonly processoEsperaGateway: IProcessoEsperaGateway,
  ) {}

  async execute(documentoNpu: string, idManager: string): Promise<void> {
    await this.processoEsperaGateway.sendProcessoEmAguardoFromKurier(
      documentoNpu,
      idManager,
    );
  }
}
