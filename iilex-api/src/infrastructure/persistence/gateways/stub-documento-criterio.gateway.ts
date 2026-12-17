import { Injectable } from '@nestjs/common';
import { IDocumentoCriterioGateway } from '../../../application/iilex/pasta/ports/documento-criterio.gateway';

@Injectable()
export class StubDocumentoCriterioGateway implements IDocumentoCriterioGateway {
  async sendPastaIILEXToManager(
    _idDocumento: string,
    _pastaIilex: string,
  ): Promise<void> {
    return;
  }
}
