export interface VinculadoAcmePort {
  processarVinculado(
    idDocumento: string,
    document: Record<string, unknown>,
  ): Promise<void>;
}
