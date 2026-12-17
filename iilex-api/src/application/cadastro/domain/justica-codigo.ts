import { InvalidInputError } from '../errors';

export type JusticaCodigo = 1 | 2 | 3;

export const JUSTICA_LABELS: Record<JusticaCodigo, string> = {
  1: 'ESTADUAL',
  2: 'FEDERAL',
  3: 'TRABALHISTA',
};

export function getJusticaLabel(codigo: JusticaCodigo): string {
  return JUSTICA_LABELS[codigo];
}

const LABEL_TO_CODIGO: Record<string, JusticaCodigo> = {
  ESTADUAL: 1,
  FEDERAL: 2,
  TRABALHISTA: 3,
};

/**
 * Normaliza valor de JUSTIÇA (número, string numérica ou label) para JusticaCodigo.
 * @throws InvalidInputError se o valor não for 1, 2 ou 3 (ou equivalente)
 */
export function parseJusticaCodigo(val: unknown): JusticaCodigo {
  if (val === null || val === undefined) {
    throw new InvalidInputError(
      'Informações do processo são obrigatórias (JUSTIÇA)',
    );
  }
  const str = String(val).trim().toUpperCase();
  const num = Number(val);
  if (Number.isInteger(num) && num >= 1 && num <= 3) {
    return num as JusticaCodigo;
  }
  if (str === '1' || str === '2' || str === '3') {
    return Number(str) as JusticaCodigo;
  }
  const codigo = LABEL_TO_CODIGO[str];
  if (codigo !== undefined) {
    return codigo;
  }
  throw new InvalidInputError(
    `Justiça inválida: valor deve ser 1 (ESTADUAL), 2 (FEDERAL) ou 3 (TRABALHISTA). Recebido: ${val}`,
  );
}
