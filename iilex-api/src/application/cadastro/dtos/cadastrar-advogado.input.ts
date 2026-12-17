import { ProcessoJudicial } from '../../../domain/entities/processo-judicial';

/**
 * Dados do processo usados pelo use case de cadastro de advogado.
 * N_PROCESSO opcional (para log); ADVOGADO_PARTE_ADVERSA e NUMERO_OAB podem vir de PARTES_PROCESSUAIS.
 */
export type CadastrarAdvogadoProcessoInput = Partial<
  Pick<ProcessoJudicial, 'N_PROCESSO'>
> & {
  ADVOGADO_PARTE_ADVERSA?: string;
  NUMERO_OAB?: string;
};
