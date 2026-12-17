export interface IPreCapFilaGateway {
  sendDocumentToCaptureProcess(
    nProcesso: string,
    tribunal?: string,
    portal?: string,
    dataAutuacao?: Date,
    classeProcessual?: string,
    linkProcesso?: string,
    idTipoProc?: number,
    idParamManager?: number,
  ): Promise<void>;
}
