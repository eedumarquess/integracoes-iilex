export interface CitacaoAcmePort {
  processarCitacao(
    idDocumento: string,
    document: Record<string, unknown>,
  ): Promise<void>;
}
