import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { ConfigModule } from '@nestjs/config';
import { ApplicationModule } from 'src/application/application.module';
import { LOGGER_PORT } from 'src/application/ports/tokens';
import { LoggingModule } from 'src/infrastructure/logging/logging.module';
import {
  AGENDA_ACME_PORT,
  CADASTRO_PARTIES_PORT,
  CITACAO_ACME_PORT,
  ACME_CONFIG_PORT,
  ACME_LOCK_PORT,
  IILEX_ACME_PORT,
  VINCULADO_ACME_PORT,
} from '../../application/ports/tokens';
import type {
  AgendaAcmePort,
  CadastroPartiesPort,
  CitacaoAcmePort,
  AcmeConfigPort,
  AcmeLockPort,
  IilexAcmePort,
  VinculadoAcmePort,
} from '../../application/acme/ports';
import { SendDocumentToIilexUseCase } from '../../application/acme/use-cases/send-document-to-iilex.use-case';
import { CreateDocumentStatusUseCase } from '../../application/document/use-cases/create-document-status.use-case';
import { GetDocumentStatusUseCase } from '../../application/document/use-cases/get-document-status.use-case';
import { GetInfoCapturedDocumentsUseCase } from '../../application/document/use-cases/get-info-captured-documents.use-case';
import { UpdateDocumentStatusUseCase } from '../../application/document/use-cases/update-document-status.use-case';
import { SendDocumentToEsteiraEnviadosUseCase } from '../../application/iilex/documento/use-cases/send-document-to-esteira-enviados.use-case';
import { SendPastaIILEXToManagerUseCase } from '../../application/iilex/pasta/use-cases/send-pasta-iilex-to-manager.use-case';
import { GetLockedProcessesUseCase } from '../../application/process/use-cases/get-locked-processes.use-case';
import { UpdateStatusToErroNumeroProcessoUseCase } from '../../application/process/use-cases/update-status-to-erro-numero-processo.use-case';
import { UpdateStatusToProcessoJaCadastradoUseCase } from '../../application/process/use-cases/update-status-to-processo-ja-cadastrado.use-case';
import type { LoggerPort } from '../../application/iilex/core/ports/logger.port';
import { AgendaAcmeAdapter } from '../../infrastructure/acme/agenda-acme.adapter';
import { CadastroPartiesAdapter } from '../../infrastructure/acme/cadastro-parties.adapter';
import { CitacaoAcmeAdapter } from '../../infrastructure/acme/citacao-acme.adapter';
import { AcmeConfigAdapter } from '../../infrastructure/acme/acme-config.adapter';
import { AcmeLockAdapter } from '../../infrastructure/acme/acme-lock.adapter';
import { IilexAcmeAdapter } from '../../infrastructure/acme/iilex-acme.adapter';
import { VinculadoAcmeAdapter } from '../../infrastructure/acme/vinculado-acme.adapter';
import { AgendaModule } from '../agenda/agenda.module';
import { CadastroModule } from '../cadastro/cadastro.module';
import { CitacaoModule } from '../citacao/citacao.module';
import { IilexModule } from '../iilex/iilex.module';
import { VinculadosModule } from '../vinculados/vinculados.module';
import { AcmeController } from './acme.controller';
import { AcmeService } from './acme.service';

@Module({
  imports: [
    ConfigModule,
    ApplicationModule,
    LoggingModule,
    CadastroModule,
    IilexModule,
    CitacaoModule,
    VinculadosModule,
    AgendaModule,
    CacheModule.register({
      ttl: 60,
      max: 10,
    }),
  ],
  controllers: [AcmeController],
  providers: [
    AcmeService,
    { provide: ACME_LOCK_PORT, useClass: AcmeLockAdapter },
    { provide: ACME_CONFIG_PORT, useClass: AcmeConfigAdapter },
    { provide: CADASTRO_PARTIES_PORT, useClass: CadastroPartiesAdapter },
    { provide: IILEX_ACME_PORT, useClass: IilexAcmeAdapter },
    { provide: CITACAO_ACME_PORT, useClass: CitacaoAcmeAdapter },
    { provide: VINCULADO_ACME_PORT, useClass: VinculadoAcmeAdapter },
    { provide: AGENDA_ACME_PORT, useClass: AgendaAcmeAdapter },
    {
      provide: SendDocumentToIilexUseCase,
      useFactory: (
        getInfoCapturedDocuments: GetInfoCapturedDocumentsUseCase,
        createDocumentStatus: CreateDocumentStatusUseCase,
        updateDocumentStatus: UpdateDocumentStatusUseCase,
        getDocumentStatus: GetDocumentStatusUseCase,
        updateStatusToErroNumeroProcesso: UpdateStatusToErroNumeroProcessoUseCase,
        updateStatusToProcessoJaCadastrado: UpdateStatusToProcessoJaCadastradoUseCase,
        sendPastaIILEXToManager: SendPastaIILEXToManagerUseCase,
        sendDocumentToEsteiraEnviados: SendDocumentToEsteiraEnviadosUseCase,
        getLockedProcesses: GetLockedProcessesUseCase,
        cadastroParties: CadastroPartiesPort,
        iilex: IilexAcmePort,
        citacao: CitacaoAcmePort,
        vinculado: VinculadoAcmePort,
        agenda: AgendaAcmePort,
        config: AcmeConfigPort,
        lock: AcmeLockPort,
        logger: LoggerPort,
      ) =>
        new SendDocumentToIilexUseCase(
          getInfoCapturedDocuments,
          createDocumentStatus,
          updateDocumentStatus,
          getDocumentStatus,
          updateStatusToErroNumeroProcesso,
          updateStatusToProcessoJaCadastrado,
          sendPastaIILEXToManager,
          sendDocumentToEsteiraEnviados,
          getLockedProcesses,
          cadastroParties,
          iilex,
          citacao,
          vinculado,
          agenda,
          config,
          lock,
          logger,
        ),
      inject: [
        GetInfoCapturedDocumentsUseCase,
        CreateDocumentStatusUseCase,
        UpdateDocumentStatusUseCase,
        GetDocumentStatusUseCase,
        UpdateStatusToErroNumeroProcessoUseCase,
        UpdateStatusToProcessoJaCadastradoUseCase,
        SendPastaIILEXToManagerUseCase,
        SendDocumentToEsteiraEnviadosUseCase,
        GetLockedProcessesUseCase,
        CADASTRO_PARTIES_PORT,
        IILEX_ACME_PORT,
        CITACAO_ACME_PORT,
        VINCULADO_ACME_PORT,
        AGENDA_ACME_PORT,
        ACME_CONFIG_PORT,
        ACME_LOCK_PORT,
        LOGGER_PORT,
      ],
    },
  ],
})
export class AcmeModule {}
