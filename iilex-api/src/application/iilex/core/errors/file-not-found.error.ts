/**
 * Erro de aplicação quando o arquivo não existe no caminho informado.
 */
export class FileNotFoundError extends Error {
  constructor(
    public readonly filePath: string,
    message?: string,
  ) {
    super(
      message ??
        `Arquivo nao encontrado: ${filePath}. Historico nao sera criado para evitar registro vazio.`,
    );
    this.name = 'FileNotFoundError';
    Object.setPrototypeOf(this, FileNotFoundError.prototype);
  }
}
