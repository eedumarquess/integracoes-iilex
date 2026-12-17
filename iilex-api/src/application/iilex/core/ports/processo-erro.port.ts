export interface ProcessoErroPort {
  marcarErroIilex(idDocumento: string): Promise<void>;
}
