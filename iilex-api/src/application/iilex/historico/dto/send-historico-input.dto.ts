/**
 * Input normalizado para criação de histórico no Iilex.
 * Pode ser construído a partir de params brutos (Record) via toSendHistoricoInput().
 */
export interface SendHistoricoInput {
  idprocesso: string | number;
  descricao: string;
  filePath: string;
  idDocumento?: string;
  /** ID do tipo de arquivo no Iilex (ex.: 5 produção, 2 dev). Omitido = usar padrão no mapper. */
  tipoArquivoId?: number;
  /** Campos extras do payload Iilex (Data_do_histórico, Farol, Usuário_cadastro, etc.) para o POST historicos. */
  extraPayload?: Record<string, unknown>;
}
