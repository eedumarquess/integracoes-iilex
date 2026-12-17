/**
 * Porta para resolução do ID de tipo de andamento no Iilex por descrição.
 * A implementação pode usar cache (ex.: CachePort) para evitar chamadas repetidas à API.
 */
export interface TipoAndamentoPort {
  findIdByDescricao(descricao: string): Promise<string | null>;
}
