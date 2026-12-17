import { Inject, Injectable } from '@nestjs/common';
import { IProcessoEsperaGateway } from '../ports/processo-espera.gateway';
import { PROCESSO_ESPERA_GATEWAY } from '../../ports/tokens';
import { ProcessoEspera } from '../../../domain/entities/processo-espera';

@Injectable()
export class GetInfoProcessosEmAguardoUseCase {
  constructor(
    @Inject(PROCESSO_ESPERA_GATEWAY)
    private readonly processoEsperaGateway: IProcessoEsperaGateway,
  ) {}

  async execute(status: string): Promise<ProcessoEspera[]> {
    return this.processoEsperaGateway.getInfoProcessosEmAguardo(status);
  }
}
