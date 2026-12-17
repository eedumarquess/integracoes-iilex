/**
 * DTO mínimo aceito por validarEntrada e identificarTipoPessoa (ProcessoJudicial ou DTOs de cadastro).
 * JUSTIÇA pode vir como número (1|2|3), string numérica ou label (ESTADUAL, FEDERAL, TRABALHISTA).
 */
export interface ProcessoInputMinimoDto {
  JUSTIÇA?: string | number;
  [key: string]: unknown;
}
