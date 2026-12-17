export type {
  IilexCitacaoPort,
  QueryProcessResult,
  HistoricoCitacaoInput,
} from './iilex-citacao.port';
export type {
  CaptureQueuePort,
  EnqueueCaptureParams,
} from './capture-queue.port';
export type {
  ProcessStatusPort,
  UpdateStatusParams,
  ProcessStatusValue,
} from './process-status.port';
export type { CitacaoPathResolverPort } from './citacao-path-resolver.port';
export type { TribunalResolverPort } from './tribunal-resolver.port';
export type {
  CitacaoConfigPort,
  RuntimeInfo,
  RuntimeEnv,
} from './citacao-config.port';
export type { CitacaoLoggerPort, LoggerMeta } from './logger.port';
