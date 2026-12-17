/**
 * Port para enfileirar documento na fila de captura.
 */
export interface EnqueueCaptureParams {
  npu: string;
  tribunal: string;
  portal: string;
  dataAutuacao: Date;
  classeProcessual?: string;
  linkProcesso?: string | null;
  idTipoProc: number;
}

export interface CaptureQueuePort {
  enqueueCapture(params: EnqueueCaptureParams): Promise<unknown>;
}
