export interface ProcessoVinculadoStatusPayload {
  processoOriginalId: string;
  novoProcessoId: string;
  dataVinculacao: string;
  status: string;
}

export interface ProcessoVinculadoStatusPort {
  /**
   * Atualiza o status do processo vinculado via HTTP.
   * Erros de rede/HTTP não devem propagar (adapter loga e segue).
   */
  updateStatus(payload: ProcessoVinculadoStatusPayload): Promise<void>;
}
