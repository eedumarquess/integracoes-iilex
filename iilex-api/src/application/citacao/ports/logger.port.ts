/**
 * Port de logger com assinatura neutra (sem parâmetros específicos de DatabaseLoggerService).
 * Meta estruturado: { context?, op?, npu?, ... }.
 * O adapter traduz para o formato atual do DatabaseLoggerService.
 */
export type LoggerMeta = Record<string, unknown>;

export interface CitacaoLoggerPort {
  log(message: string, meta?: LoggerMeta): void;
  debug?(message: string, meta?: LoggerMeta): void;
  warn?(message: string, meta?: LoggerMeta): void;
  error?(message: string, meta?: LoggerMeta): void;
}
