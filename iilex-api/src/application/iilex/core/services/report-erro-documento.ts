import { LoggerPort } from '../ports/logger.port';
import { ProcessoErroPort } from '../ports/processo-erro.port';

const CONTEXT = 'ReportErroDocumento';

/**
 * Centraliza a política de "marcar documento para fila de erros IILEX" + log.
 * Use no orquestrador (ex.: SendHistoricoUseCase) em vez de duplicar o bloco.
 */
export async function reportErroDocumento(
  idDocumento: string,
  reason: string,
  context: Record<string, unknown>,
  processoErro: ProcessoErroPort,
  logger: LoggerPort,
): Promise<void> {
  try {
    await processoErro.marcarErroIilex(idDocumento);
    logger.log(
      `Documento ${idDocumento} enviado para fila de erros IILEX (${reason})`,
      CONTEXT,
      [{ operation: 'reportErroDocumento', idDocumento, ...context }],
    );
  } catch (dbError: unknown) {
    const message =
      dbError instanceof Error ? dbError.message : String(dbError);
    const stack = dbError instanceof Error ? dbError.stack : undefined;
    logger.error(
      `Erro ao enviar documento para fila de erros: ${message}`,
      stack,
      CONTEXT,
      [{ operation: 'reportErroDocumento_failed', idDocumento }],
    );
  }
}
