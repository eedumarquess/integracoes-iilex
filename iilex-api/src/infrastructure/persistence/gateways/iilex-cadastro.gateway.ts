import { Injectable } from '@nestjs/common';
import { IilexService } from '../../../modules/iilex/iilex.service';
import {
  ICadastroIilexGateway,
  InsertPessoaParams,
  PessoaRegistro,
  TipoDocumentoBusca,
} from '../../../application/cadastro/ports/cadastro-iilex.gateway';
import { PessoaFactory } from '../../acme/factories/pessoa.factory';

@Injectable()
export class IilexCadastroGateway implements ICadastroIilexGateway {
  constructor(private readonly iilexService: IilexService) {}

  async insertPessoa(params: InsertPessoaParams): Promise<{ id: string }> {
    const pessoaCriada = PessoaFactory.criarPessoa(
      params.tipoPessoa,
      params.tipoProcesso,
      params.nome,
      params.documento,
      params.oab,
      params.escritorio,
    );

    if (params.tipoParte === 'reu') {
      pessoaCriada.idtabaux1 = '2';
    }

    const responseCadastro = await this.iilexService.insertInModule({
      module: 'Cadastro',
      params: pessoaCriada as unknown as Record<string, unknown>,
    });

    return { id: responseCadastro?.id ?? '' };
  }

  async findByNome(nome: string): Promise<PessoaRegistro[]> {
    const valorComAspas = `'${nome.trim()}'`;
    const responseProcura = await this.iilexService.queryModulesAndSubmodules({
      module: 15,
      params: { texto1: valorComAspas },
    });
    return responseProcura?.registros?.registro || [];
  }

  async findByDocumento(
    tipo: TipoDocumentoBusca,
    documentoLimpo: string,
  ): Promise<PessoaRegistro[]> {
    const campo = tipo === 'cpf' ? 'textocpf1' : 'textocnpj1';
    const responseProcura = await this.iilexService.queryModulesAndSubmodules({
      module: 15,
      params: { [campo]: documentoLimpo },
    });
    return responseProcura?.registros?.registro || [];
  }
}
