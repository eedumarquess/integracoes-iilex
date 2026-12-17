export function buildQueryParams(params: Record<string, any>): string {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== null && value !== undefined && value !== '') {
      searchParams.append(key, String(value));
    }
  }
  return searchParams.toString();
}

export function extractIilexId(response: any): string | number | undefined {
  return (
    response?.id ||
    response?.registro?.id ||
    response?.registros?.registro?.[0]?.id
  );
}

export function findSubModule(module: any, nomeSubmodulo: string) {
  return module?.modulos?.modulo.find(
    (subModule: any) => subModule.nome === nomeSubmodulo,
  );
}

export function findCampoEncontrado(subModulo: any, campoTabela: string) {
  return subModulo?.campos?.campo.find(
    (config: any) => config.campotabela === campoTabela,
  );
}

function normalizeLabel(value: string): string {
  return value
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function findValorEncontrado(
  campoEncontrado: any,
  requestString: string,
) {
  const valores = campoEncontrado?.valores?.valor;

  return valores?.find(
    (item: any) =>
      typeof item.label === 'string' &&
      typeof requestString === 'string' &&
      normalizeLabel(item.label) === normalizeLabel(requestString),
  );
}
