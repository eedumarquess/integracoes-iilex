/**
 * Extrai o primeiro nome de um campo que pode conter múltiplos valores separados por |.
 */
export function extractName(field: string | null | undefined): string {
  if (!field || typeof field !== 'string') {
    return '';
  }

  try {
    return field.split('|')[0].trim();
  } catch {
    return field.trim();
  }
}
