import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { VinculadosController } from './vinculados.controller';
import { VinculadosService } from './vinculados.service';
import { ApplicationModule } from '../../application/application.module';
import { IilexModule } from '../iilex/iilex.module';
import { LoggingModule } from '../../infrastructure/logging/logging.module';
import { GetVinculadoUseCase } from '../../application/vinculados/use-cases/get-vinculado.use-case';
import { IilexProcessoAdapter } from '../../infrastructure/vinculados/adapters/iilex-processo.adapter';
import { TribunalInfoAdapter } from '../../infrastructure/vinculados/adapters/tribunal-info.adapter';
import { ProcessoVinculadoStatusAdapter } from '../../infrastructure/vinculados/adapters/processo-vinculado-status.adapter';
import { CaptureProcessAdapter } from '../../infrastructure/vinculados/adapters/capture-process.adapter';
import {
  IILEX_PROCESSO_PORT,
  TRIBUNAL_INFO_PORT,
  PROCESSO_VINCULADO_STATUS_PORT,
  CAPTURE_PROCESS_PORT,
} from '../../application/ports/tokens';

@Module({
  imports: [ApplicationModule, IilexModule, ConfigModule, LoggingModule],
  controllers: [VinculadosController],
  providers: [
    { provide: IILEX_PROCESSO_PORT, useClass: IilexProcessoAdapter },
    { provide: TRIBUNAL_INFO_PORT, useClass: TribunalInfoAdapter },
    {
      provide: PROCESSO_VINCULADO_STATUS_PORT,
      useClass: ProcessoVinculadoStatusAdapter,
    },
    { provide: CAPTURE_PROCESS_PORT, useClass: CaptureProcessAdapter },
    GetVinculadoUseCase,
    VinculadosService,
  ],
  exports: [VinculadosService],
})
export class VinculadosModule {}
