export { extractName } from '../../domain/shared/name-extractor';

export function toTitleCase(str: string) {
  return str.replace(
    /\w\S*/g,
    (text) => text.charAt(0).toUpperCase() + text.substring(1).toLowerCase(),
  );
}

export function normalizeDate(
  dateStr: string | null | undefined,
): string | null {
  if (!dateStr || typeof dateStr !== 'string') {
    return null;
  }

  try {
    dateStr = dateStr.replace(/-/g, '/');

    const parts = dateStr.split('/');
    if (parts.length !== 3) return dateStr;

    const [day, month] = parts;
    let year = parts[2];

    if (year.length === 2) {
      const currentYear = new Date().getFullYear();
      const currentCentury = Math.floor(currentYear / 100) * 100;

      year =
        parseInt(year) > currentYear % 100
          ? (currentCentury - 100 + parseInt(year)).toString()
          : (currentCentury + parseInt(year)).toString();
    }

    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  } catch {
    return null;
  }
}

export function formatDateToSQL(
  dateString: string | null | undefined,
): string | null {
  if (!dateString || typeof dateString !== 'string') {
    return null;
  }

  try {
    const datePartes = dateString.split('/');
    if (datePartes.length !== 3) {
      return null;
    }

    const [day, month, year] = datePartes;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  } catch {
    return null;
  }
}

export function formatProcessClass(classString: string): string {
  return classString === 'TRABALHISTA' ? 'Trabalhista' : 'Cível';
}

export function formatFieldValue(value: string | null | undefined) {
  return typeof value === 'string' ? toTitleCase(value) : value;
}

export function cleanString(str: string | null | undefined): string {
  return str?.trim().toLowerCase() ?? '';
}
