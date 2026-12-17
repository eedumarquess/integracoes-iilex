import { ProcessoJudicial } from '../../../domain/entities/processo-judicial';

/**
 * Dados do processo usados pelo use case de cadastro de pessoa (autor/réu).
 * N_PROCESSO opcional (para log); AUTOR/CPF_CNPJ para autor; REU_PRINCIPAL/REUPRINCIPAL/CPFCNPJREU para réu; JUSTIÇA em identificarTipoPessoa.
 */
export type CadastrarPessoaProcessoInput = Partial<
  Pick<
    ProcessoJudicial,
    | 'N_PROCESSO'
    | 'AUTOR'
    | 'CPF_CNPJ'
    | 'REU_PRINCIPAL'
    | 'REUPRINCIPAL'
    | 'CPFCNPJREU'
    | 'JUSTIÇA'
  >
>;
