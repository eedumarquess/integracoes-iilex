/**
 * Resultado explícito da busca por valor na configuração do módulo.
 * Elimina ambiguidade entre "id encontrado" e "valor ecoado quando não encontrado".
 */
export type GetInfoByConfigurationResult =
  | { found: true; id: number }
  | { found: false; value: string };

export interface ConfiguracoesModuloPort {
  /**
   * Resolve o valor (id ou fallback) a partir da configuração do módulo.
   * Cache e detalhes de onde vem a config ficam na implementação (adapter).
   */
  getValorEncontrado(
    idModulo: number,
    nomeSubmodulo: string,
    campoTabela: string,
    requestString: string,
  ): Promise<GetInfoByConfigurationResult>;
}
