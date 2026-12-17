import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CitacaoService } from './citacao.service';
import { CitacaoController } from './citacao.controller';
import { ApplicationModule } from '../../application/application.module';
import { IilexModule } from '../iilex/iilex.module';
import { LoggingModule } from '../../infrastructure/logging/logging.module';
import { ProcessarCitacaoUseCase } from '../../application/citacao/use-cases/processar-citacao.use-case';
import { IilexCitacaoAdapter } from '../../infrastructure/citacao/iilex-citacao.adapter';
import { CaptureQueueCitacaoAdapter } from '../../infrastructure/citacao/capture-queue-citacao.adapter';
import { ProcessStatusHttpAdapter } from '../../infrastructure/citacao/process-status-http.adapter';
import { CitacaoPathResolverAdapter } from '../../infrastructure/citacao/citacao-path-resolver.adapter';
import { TribunalResolverAdapter } from '../../infrastructure/citacao/tribunal-resolver.adapter';
import { CitacaoConfigAdapter } from '../../infrastructure/citacao/citacao-config.adapter';
import {
  IILEX_CITACAO_PORT,
  CAPTURE_QUEUE_CITACAO_PORT,
  PROCESS_STATUS_PORT,
  CITACAO_PATH_RESOLVER_PORT,
  TRIBUNAL_RESOLVER_PORT,
  CITACAO_CONFIG_PORT,
  CITACAO_LOGGER_PORT,
  FILE_STORAGE_PORT,
} from '../../application/ports/tokens';
import { CitacaoLoggerAdapter } from '../../infrastructure/citacao/citacao-logger.adapter';

@Module({
  imports: [ConfigModule, ApplicationModule, IilexModule, LoggingModule],
  providers: [
    { provide: IILEX_CITACAO_PORT, useClass: IilexCitacaoAdapter },
    {
      provide: CAPTURE_QUEUE_CITACAO_PORT,
      useClass: CaptureQueueCitacaoAdapter,
    },
    {
      provide: CITACAO_PATH_RESOLVER_PORT,
      useClass: CitacaoPathResolverAdapter,
    },
    { provide: TRIBUNAL_RESOLVER_PORT, useClass: TribunalResolverAdapter },
    { provide: CITACAO_CONFIG_PORT, useClass: CitacaoConfigAdapter },
    { provide: CITACAO_LOGGER_PORT, useClass: CitacaoLoggerAdapter },
    { provide: PROCESS_STATUS_PORT, useClass: ProcessStatusHttpAdapter },
    {
      provide: ProcessarCitacaoUseCase,
      useFactory: (
        iilex: any,
        captureQueue: any,
        processStatus: any,
        fileStorage: any,
        pathResolver: any,
        tribunalResolver: any,
        config: any,
        logger: any,
      ) =>
        new ProcessarCitacaoUseCase(
          iilex,
          captureQueue,
          processStatus,
          fileStorage,
          pathResolver,
          tribunalResolver,
          config,
          logger,
        ),
      inject: [
        IILEX_CITACAO_PORT,
        CAPTURE_QUEUE_CITACAO_PORT,
        PROCESS_STATUS_PORT,
        FILE_STORAGE_PORT,
        CITACAO_PATH_RESOLVER_PORT,
        TRIBUNAL_RESOLVER_PORT,
        CITACAO_CONFIG_PORT,
        CITACAO_LOGGER_PORT,
      ],
    },
    CitacaoService,
  ],
  controllers: [CitacaoController],
  exports: [CitacaoService],
})
export class CitacaoModule {}
