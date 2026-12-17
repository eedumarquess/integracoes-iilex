export interface PreCapFila {
  idCaptura: number;
  nProcesso: string;
  dataAutuacao: Date | null;
  dataCaptura: Date;
  idParamPesquisa: number;
  portal: string;
  tribunal: string;
  idStatus: number;
  idDocumento: number | null;
  linkProcesso: string | null;
  idParamManager: number | null;
  idTipoProc: number | null;
  classeProcessual: string | null;
  dataAtualizacao: Date;
}
