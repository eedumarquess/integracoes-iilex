/**
 * Resultado da inserção em módulo: id extraído + resposta bruta da API.
 */
export interface InsertInModuleResult {
  id: string | number;
  [key: string]: unknown;
}

/**
 * Porta: use case passa params brutos; o adapter (infra) normaliza o payload
 * para o formato que a API IILEX espera antes de enviar.
 */
export interface InsertInModuleGateway {
  insertInModule(
    module: string | number,
    params: Record<string, unknown>,
  ): Promise<InsertInModuleResult>;
}
