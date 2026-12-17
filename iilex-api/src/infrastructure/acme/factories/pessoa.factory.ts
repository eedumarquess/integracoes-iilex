import type { Pessoa } from '../../../domain/pessoa/pessoa.interface';
import { TipoPessoa } from '../../../domain/enums/tipo-pessoa.enum';
import { Advogado, PessoaFisica, PessoaJuridica } from './pessoa-classes';

export class PessoaFactory {
  static criarPessoa(
    tipo: TipoPessoa,
    processo: string,
    nome: string,
    documento: string,
    oab?: string,
    escritorio?: string,
  ): Pessoa {
    switch (tipo) {
      case TipoPessoa.FISICA:
        return new PessoaFisica(nome, documento, processo);

      case TipoPessoa.JURIDICA:
        return new PessoaJuridica(nome, documento, processo);

      case TipoPessoa.ADVOGADO:
        if (!oab) {
          throw new Error(
            '[PessoaFactory] - O campo OAB é obrigatório para criação de um Advogado.',
          );
        }
        return new Advogado(nome, documento, oab, escritorio, processo);

      default:
        throw new Error(`[PessoaFactory] - Tipo de pessoa inválido: ${tipo}`);
    }
  }
}
