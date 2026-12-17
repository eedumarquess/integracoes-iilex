/**
 * Formata UF e número OAB no padrão esperado pelo sistema.
 * Função pura para padronização e testes.
 */
export function formatOab(uf: string, numeroOab: string): string {
  return `OAB/${uf}-${numeroOab}`;
}
