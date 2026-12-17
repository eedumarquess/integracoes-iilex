import { removerPontuacaoNumerica } from '../../shared/format-document-number';
import type { Pessoa } from '../../../domain/pessoa/pessoa.interface';

const getTodayDate = (): string => {
  return new Date().toISOString().split('T')[0];
};

const TipoPessoaApi = {
  FISICA: 'F',
  JURIDICA: 'J',
} as const;

const IdTabAux = {
  TRABALHISTA: '4',
  OUTROS: '83',
  ADVOGADO: '5',
} as const;

abstract class PessoaBase implements Pessoa {
  texto1: string;
  idtabaux1: string;
  data2: string;

  constructor(nome: string, processo: string) {
    this.texto1 = nome.toUpperCase();
    this.idtabaux1 = processo === '3' ? IdTabAux.TRABALHISTA : IdTabAux.OUTROS;
    this.data2 = getTodayDate();
  }
}

export class PessoaFisica extends PessoaBase {
  textocpf1: string;
  tipopessoa1: string;

  constructor(nome: string, cpf: string, processo: string) {
    super(nome, processo);
    this.textocpf1 = removerPontuacaoNumerica(cpf);
    this.tipopessoa1 = TipoPessoaApi.FISICA;
  }
}

export class PessoaJuridica extends PessoaBase {
  textocnpj1: string;
  tipopessoa1: string;

  constructor(nome: string, cnpj: string, processo: string) {
    super(nome, processo);
    this.textocnpj1 = removerPontuacaoNumerica(cnpj);
    this.tipopessoa1 = TipoPessoaApi.JURIDICA;
  }
}

export class Advogado extends PessoaBase {
  textocpf1: string;
  tipopessoa1: string;
  texto15: string;
  texto11: string;

  constructor(
    nome: string,
    cpf: string,
    oab: string,
    escritorio: string,
    processo: string,
  ) {
    super(nome, processo);
    this.textocpf1 = removerPontuacaoNumerica(cpf);
    this.tipopessoa1 = TipoPessoaApi.FISICA;
    this.texto15 = oab;
    this.texto11 = escritorio || nome;
    this.idtabaux1 = IdTabAux.ADVOGADO;
  }
}
