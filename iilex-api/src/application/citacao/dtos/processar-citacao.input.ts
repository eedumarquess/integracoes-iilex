/**
 * Documento mínimo para processamento de citação.
 */
export interface ProcessarCitacaoDocument {
  N_PROCESSO: string;
  DATA_CITACAO?: string | Date;
  DATA_AJUIZAMENTO?: string | Date;
  FORMA_RECEBIMENTO?: string;
  CLASSE_PROCESSO?: string;
  TIPORITOACAO?: string;
  PATH?: string;
  idDocumento?: string | number;
  ID_DOCUMENTO?: string | number;
}

export interface ProcessarCitacaoInput {
  idManager: string;
  document: ProcessarCitacaoDocument;
}
