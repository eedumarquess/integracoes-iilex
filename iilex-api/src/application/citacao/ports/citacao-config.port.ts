/**
 * Port para configuração usada pelo use case de citação.
 */
export type RuntimeEnv = 'production' | 'development' | 'test';

export interface RuntimeInfo {
  env: RuntimeEnv;
}

export interface CitacaoConfigPort {
  isCitacaoModuleEnabled(): boolean;
  getRuntime(): RuntimeInfo;
  getAcmeOrchestratorUrl(): string;
}
