import type {
  SendDocumentParams,
  SendDocumentResult,
} from '../../documento/dto/send-document-input.dto';

export interface IilexApiPort {
  get<T = any>(path: string, query?: Record<string, any>): Promise<T>;
  post<T = any>(
    path: string,
    query?: Record<string, any>,
    body?: any,
    headers?: Record<string, string>,
  ): Promise<T>;
  /**
   * Upload de documento (multipart) para o módulo Judicial.
   * Timeout e retry aplicados no adapter. 4xx/5xx são mapeados para UploadFailedError.
   */
  uploadDocumento(
    params: SendDocumentParams,
    fileStream: NodeJS.ReadableStream,
  ): Promise<SendDocumentResult>;
}
