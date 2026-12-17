import { TipoPessoa } from '../../../domain/enums/tipo-pessoa.enum';

export interface InsertPessoaParams {
  tipoPessoa: TipoPessoa;
  tipoProcesso: string;
  nome: string;
  documento: string;
  oab?: string;
  escritorio?: string;
  tipoParte?: string;
}

export interface PessoaRegistro {
  idregistro: string;
  texto1?: string;
  nome?: string;
  textocpf1?: string;
  textocnpj1?: string;
  [key: string]: string | number | undefined;
}

export type TipoDocumentoBusca = 'cpf' | 'cnpj';

export interface ICadastroIilexGateway {
  insertPessoa(params: InsertPessoaParams): Promise<{ id: string }>;
  findByNome(nome: string): Promise<PessoaRegistro[]>;
  findByDocumento(
    tipo: TipoDocumentoBusca,
    documentoLimpo: string,
  ): Promise<PessoaRegistro[]>;
}
