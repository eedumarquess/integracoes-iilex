import { Inject, Injectable } from '@nestjs/common';
import { IEsteiraGateway } from '../../iilex/documento/ports/esteira.gateway';
import { ESTEIRA_GATEWAY } from '../../ports/tokens';

@Injectable()
export class UpdateStatusToErroNumeroProcessoUseCase {
  constructor(
    @Inject(ESTEIRA_GATEWAY)
    private readonly esteiraGateway: IEsteiraGateway,
  ) {}

  async execute(idDocumento: string): Promise<void> {
    await this.esteiraGateway.updateStatusToErroNumeroProcesso(idDocumento);
  }
}
