import { Injectable } from '@nestjs/common';
import { IEsteiraGateway } from '../../../application/iilex/documento/ports/esteira.gateway';

@Injectable()
export class StubEsteiraGateway implements IEsteiraGateway {
  async sendDocumentToEsteiraEnviados(_idDocumento: string): Promise<void> {
    return;
  }

  async updateStatusToErroNumeroProcesso(_idDocumento: string): Promise<void> {
    return;
  }

  async updateStatusToProcessoJaCadastrado(
    _idDocumento: string,
  ): Promise<void> {
    return;
  }

  async updateStatusToProcessoComErroIILEX(
    _idDocumento: string,
  ): Promise<void> {
    return;
  }
}
