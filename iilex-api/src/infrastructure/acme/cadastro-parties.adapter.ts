import { Injectable } from '@nestjs/common';
import { CadastroService } from '../../modules/cadastro/cadastro.service';
import type {
  CadastroPartiesPort,
  CadastroPartiesResult,
} from '../../application/acme/ports';

const JUSTICA_FIELD = 'JUSTI\u00c7A';

@Injectable()
export class CadastroPartiesAdapter implements CadastroPartiesPort {
  constructor(private readonly cadastroService: CadastroService) {}

  async registerParties(
    documentJudicial: Record<string, unknown>,
    partesProcessuais: Record<string, unknown>,
  ): Promise<CadastroPartiesResult> {
    const autor = await this.cadastroService.cadastrarPessoa(
      documentJudicial,
      'autor',
    );
    const reu = await this.cadastroService.cadastrarPessoa(
      documentJudicial,
      'reu',
    );
    const advogado = await this.cadastroService.cadastrarAdvogado(
      String(documentJudicial[JUSTICA_FIELD] ?? ''),
      partesProcessuais,
      String(documentJudicial.UF ?? ''),
      String(documentJudicial.ESCRITORIO ?? ''),
    );

    return { autor, reu, advogado };
  }
}
