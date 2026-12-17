/**
 * Remove pontuação e caracteres não numéricos de documento (CPF/CNPJ).
 */
export function removerPontuacaoNumerica(valor: string): string {
  return valor.replace(/[^\d]/g, '');
}
