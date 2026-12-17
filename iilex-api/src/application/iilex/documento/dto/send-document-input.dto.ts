/**
 * Parâmetros enviados na query do upload de documento para a API Iilex.
 * Campos explícitos usados pelo endpoint de documentos.
 */
export interface SendDocumentParams {
  idprocesso: string | number;
  idhistorico?: string | number;
  Tipo_de_Arquivo: number;
  Nome: string;
  Data: string;
  Descrição?: string;
}

/**
 * Input do use case SendDocument.
 */
export interface SendDocumentInput {
  filePath: string;
  params: SendDocumentParams;
  idDocumento?: string;
}

/**
 * Resultado do upload de documento (resposta da API Iilex).
 * Estrutura mínima; a API pode retornar mais campos.
 */
export interface SendDocumentResult {
  data?: unknown;
  [key: string]: unknown;
}
