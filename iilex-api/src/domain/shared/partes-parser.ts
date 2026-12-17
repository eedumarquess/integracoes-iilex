/**
 * Parser de partes: valores separados por | (ex.: nomes, documentos, OAB).
 * Parsing/normalização de string — não regra de negócio.
 */
const SEPARADOR = '|';

/**
 * Quebra um valor em partes por |, aplica trim em cada parte.
 * Retorna array vazio se valor for null/undefined.
 */
export function parsePartes(valor: string | null | undefined): string[] {
  if (valor == null || typeof valor !== 'string') {
    return [];
  }
  return valor.split(SEPARADOR).map((s) => s.trim());
}

/**
 * Mesmo que parsePartes, mas filtra partes vazias.
 */
export function parsePartesNaoVazias(
  valor: string | null | undefined,
): string[] {
  return parsePartes(valor).filter((s) => s.length > 0);
}
