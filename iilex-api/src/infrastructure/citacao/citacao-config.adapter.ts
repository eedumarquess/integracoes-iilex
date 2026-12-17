import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  CitacaoConfigPort,
  RuntimeEnv,
  RuntimeInfo,
} from '../../application/citacao/ports/citacao-config.port';

function normalizeEnv(value: string | undefined): RuntimeEnv {
  const v = (value ?? 'development').trim().toLowerCase();
  if (v === 'production' || v === 'prod') return 'production';
  if (v === 'test') return 'test';
  return 'development';
}

@Injectable()
export class CitacaoConfigAdapter implements CitacaoConfigPort {
  constructor(private readonly configService: ConfigService) {}

  isCitacaoModuleEnabled(): boolean {
    return this.configService.get<boolean>('system.citacao') === true;
  }

  getRuntime(): RuntimeInfo {
    const raw =
      this.configService.get<string>('NODE_ENV') ??
      process.env.NODE_ENV ??
      'development';
    return { env: normalizeEnv(raw) };
  }

  getAcmeOrchestratorUrl(): string {
    return (
      this.configService.get<string>('ACME_ORCHESTRATOR_URL') ??
      process.env.ACME_ORCHESTRATOR_URL ??
      ''
    );
  }
}
