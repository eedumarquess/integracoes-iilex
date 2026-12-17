import { Injectable } from '@nestjs/common';
import type { CitacaoAcmePort } from '../../application/acme/ports';
import { CitacaoService } from '../../modules/citacao/citacao.service';

@Injectable()
export class CitacaoAcmeAdapter implements CitacaoAcmePort {
  constructor(private readonly citacaoService: CitacaoService) {}

  async processarCitacao(
    idDocumento: string,
    document: Record<string, unknown>,
  ): Promise<void> {
    await this.citacaoService.getCitacao(idDocumento, document);
  }
}
