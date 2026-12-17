export interface EnqueueCaptureInput {
  nProcesso: string;
  tribunal: string;
  portal: string;
  dataAutuacao?: Date;
  classeProcessual?: string;
  linkProcesso?: string;
  idTipoProc?: number;
}

export interface CaptureProcessPort {
  enqueueCapture(input: EnqueueCaptureInput): Promise<void>;
}
