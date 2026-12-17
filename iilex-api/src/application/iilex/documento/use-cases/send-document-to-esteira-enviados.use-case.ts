import { Inject, Injectable } from '@nestjs/common';
import { IEsteiraGateway } from '../ports/esteira.gateway';
import { ESTEIRA_GATEWAY } from '../../../ports/tokens';

@Injectable()
export class SendDocumentToEsteiraEnviadosUseCase {
  constructor(
    @Inject(ESTEIRA_GATEWAY)
    private readonly esteiraGateway: IEsteiraGateway,
  ) {}

  async execute(idDocumento: string): Promise<void> {
    await this.esteiraGateway.sendDocumentToEsteiraEnviados(idDocumento);
  }
}
