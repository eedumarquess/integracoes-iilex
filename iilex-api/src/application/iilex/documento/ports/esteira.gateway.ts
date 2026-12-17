export interface IEsteiraGateway {
  sendDocumentToEsteiraEnviados(idDocumento: string): Promise<void>;
  updateStatusToErroNumeroProcesso(idDocumento: string): Promise<void>;
  updateStatusToProcessoJaCadastrado(idDocumento: string): Promise<void>;
  updateStatusToProcessoComErroIILEX(idDocumento: string): Promise<void>;
}
