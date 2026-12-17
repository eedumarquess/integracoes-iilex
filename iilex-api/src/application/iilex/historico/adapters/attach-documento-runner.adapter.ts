import type { SendDocumentParams } from '../../documento/dto/send-document-input.dto';
import type { AttachDocumentoRunner } from '../use-cases/send-historico';
import type { SendDocumentUseCase } from '../../documento/use-cases/send-document.use-case';

/**
 * Adapta SendDocumentUseCase para o contrato AttachDocumentoRunner (params, filePath, idDocumento).
 * Usado por SendHistorico para anexar documento ao histórico sem depender da assinatura do use case.
 */
export function createAttachDocumentoRunner(
  sendDocumentUseCase: SendDocumentUseCase,
): AttachDocumentoRunner {
  return {
    async execute(
      params: Record<string, unknown>,
      filePath: string,
      idDocumento?: string,
    ): Promise<unknown> {
      const input = {
        filePath,
        params: params as unknown as SendDocumentParams,
        idDocumento,
      };
      return sendDocumentUseCase.execute(input);
    },
  };
}
