import { TipoPessoa } from '../enums/tipo-pessoa.enum';

export interface TipoPessoaInfo {
  tipoPessoa: TipoPessoa;
  tipoDocumento: string;
  tipoParte: string;
  tipoProcesso: string;
}

export interface AdvogadoInfo {
  id: string;
  pessoa: any;
}
