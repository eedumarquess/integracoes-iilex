import { Inject, Injectable } from '@nestjs/common';
import { IDocumentoCriterioGateway } from '../ports/documento-criterio.gateway';
import { DOCUMENTO_CRITERIO_GATEWAY } from '../../../ports/tokens';

@Injectable()
export class SendPastaIILEXToManagerUseCase {
  constructor(
    @Inject(DOCUMENTO_CRITERIO_GATEWAY)
    private readonly documentoCriterioGateway: IDocumentoCriterioGateway,
  ) {}

  async execute(idDocumento: string, pastaIilex: string): Promise<void> {
    await this.documentoCriterioGateway.sendPastaIILEXToManager(
      idDocumento,
      pastaIilex,
    );
  }
}
