/**
 * Port para resolução do caminho do arquivo no contexto de citação.
 * Encapsula a regra de windows absolute path + FILESERVER + produção/dev.
 */
export interface CitacaoPathResolverPort {
  resolveSourcePath(documentPath: string, nodeEnv: string): string;
}
