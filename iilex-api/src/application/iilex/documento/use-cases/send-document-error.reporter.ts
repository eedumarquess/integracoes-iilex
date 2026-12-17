import { EmptyFileError, UploadFailedError } from '../errors';
import { FileNotFoundError } from '../../core/errors';
import type { LoggerPort } from '../../core/ports/logger.port';

const LOG_CONTEXT = 'SendDocumentUseCase';

export interface SendDocumentErrorContext {
  idprocesso?: string | number;
  idDocumento?: string;
  sourcePath?: string;
  originalFilePath?: string;
  tempFilePath?: string;
  statusCode?: number;
}

/**
 * Política de log para erros do use case SendDocument.
 * Reporta o erro (log) e não altera o fluxo — quem chama deve rethrow.
 */
export function reportSendDocumentError(
  error: unknown,
  context: SendDocumentErrorContext,
  logger: LoggerPort,
): void {
  const baseMeta = {
    operation: 'sendDocument',
    idprocesso: context.idprocesso,
    idDocumento: context.idDocumento,
  };

  if (error instanceof FileNotFoundError) {
    logger.error(error.message, undefined, LOG_CONTEXT, [
      {
        ...baseMeta,
        sourcePath: context.sourcePath,
        originalFilePath: context.originalFilePath,
      },
    ]);
    return;
  }

  if (error instanceof EmptyFileError) {
    logger.error(error.message, undefined, LOG_CONTEXT, [
      {
        ...baseMeta,
        tempFilePath: error.filePath,
      },
    ]);
    return;
  }

  if (error instanceof UploadFailedError) {
    logger.error(
      error.message,
      error.cause instanceof Error ? error.cause.stack : undefined,
      LOG_CONTEXT,
      [{ ...baseMeta, statusCode: error.statusCode }],
    );
    return;
  }

  const msg = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack : undefined;
  logger.error(`Erro ao enviar documento: ${msg}`, stack, LOG_CONTEXT, [
    baseMeta,
  ]);
}
