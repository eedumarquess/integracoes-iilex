export interface VinculadoDocumentInput {
  N_PROCESSO: string;
  PROCESSO_ORIGEM?: string;
  DATA_AJUIZAMENTO?: string | Date;
  CLASSE_PROCESSO?: string;
  TIPORITOACAO?: string;
}

export interface GetVinculadoInput {
  idManager: string;
  document: VinculadoDocumentInput;
}
