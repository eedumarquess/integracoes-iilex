import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { PersistenceModule } from '../infrastructure/persistence/persistence.module';
import { AddIdDocumentoInicialInEsperaUseCase } from './capture/use-cases/add-id-documento-inicial-in-espera.use-case';
import { CreateDocumentStatusUseCase } from './document/use-cases/create-document-status.use-case';
import { GetCapturedDocumentsUseCase } from './document/use-cases/get-captured-documents.use-case';
import { GetDocumentStatusUseCase } from './document/use-cases/get-document-status.use-case';
import { GetInfoCapturedDocumentsLimitedUseCase } from './document/use-cases/get-info-captured-documents-limited.use-case';
import { GetInfoCapturedDocumentsUseCase } from './document/use-cases/get-info-captured-documents.use-case';
import { GetInfoProcessosEmAguardoUseCase } from './capture/use-cases/get-info-processos-em-aguardo.use-case';
import { GetLockedProcessesUseCase } from './process/use-cases/get-locked-processes.use-case';
import { SendDocumentToCaptureProcessUseCase } from './capture/use-cases/send-document-to-capture-process.use-case';
import { SendDocumentToEsteiraEnviadosUseCase } from './iilex/documento/use-cases/send-document-to-esteira-enviados.use-case';
import { SendPastaIILEXToManagerUseCase } from './iilex/pasta/use-cases/send-pasta-iilex-to-manager.use-case';
import { SendDocumentUseCase } from './iilex/documento/use-cases/send-document.use-case';
import { SendHistoricoUseCase } from './iilex/historico/use-cases/send-historico.use-case';
import { InsertInModuleUseCase } from './iilex/insercao-modulo/use-cases/insert-in-module.use-case';
import { GetInfoByConfigurationUseCase } from './iilex/modulo/use-cases/get-info-by-configuration.use-case';
import { SendProcessoEmAguardoFromKurierUseCase } from './capture/use-cases/send-processo-em-aguardo-from-kurier.use-case';
import { UpdateDocumentStatusUseCase } from './document/use-cases/update-document-status.use-case';
import { UpdateStatusToErroNumeroProcessoUseCase } from './process/use-cases/update-status-to-erro-numero-processo.use-case';
import { UpdateStatusToProcessoComErroIILEXUseCase } from './process/use-cases/update-status-to-processo-com-erro-iilex.use-case';
import { UpdateStatusToProcessoJaCadastradoUseCase } from './process/use-cases/update-status-to-processo-ja-cadastrado.use-case';
import { CadastrarPessoaUseCase } from './cadastro/use-cases/cadastrar-pessoa.use-case';
import { CadastrarAdvogadoUseCase } from './cadastro/use-cases/cadastrar-advogado.use-case';
import { LoggingModule } from '../infrastructure/logging/logging.module';
import { AxiosIilexApiAdapter } from '../infrastructure/iilex/http/axios-iilex-api.adapter';
import { InsertInModuleGatewayAdapter } from '../infrastructure/iilex/http/insert-in-module-gateway.adapter';
import { IilexConfiguracoesModuloAdapter } from '../infrastructure/iilex/http/iilex-configuracoes-modulo.adapter';
import { NodeFileStorageAdapter } from '../infrastructure/iilex/fs/node-file-storage.adapter';
import { DefaultPathResolverAdapter } from '../infrastructure/iilex/fs/default-path-resolver.adapter';
import { CacheManagerAdapter } from '../infrastructure/iilex/cache/cache-manager.adapter';
import { DatabaseLoggerAdapter } from '../infrastructure/iilex/logging/database-logger.adapter';
import { ProcessoErroAdapter } from '../infrastructure/iilex/process/processo-erro.adapter';
import { TipoAndamentoAdapter } from '../infrastructure/iilex/http/tipo-andamento.adapter';
import { SendHistoricoConfigAdapter } from '../infrastructure/iilex/config/send-historico-config.adapter';
import { createAttachDocumentoRunner } from './iilex/historico/adapters/attach-documento-runner.adapter';
import { SendHistorico } from './iilex/historico/use-cases/send-historico';
import { QueryModulesUseCase } from './iilex/modulo/use-cases/query-modules.use-case';
import { QueryFieldsAndSettingsUseCase } from './iilex/modulo/use-cases/query-fields-and-settings.use-case';
import { QueryModulesAndSubmodulesUseCase } from './iilex/modulo/use-cases/query-modules-and-submodules.use-case';
import { QueryModulesAndSubmodulesForV2UseCase } from './iilex/modulo/use-cases/query-modules-and-submodules-for-v2.use-case';
import { QueryMovementsUseCase } from './iilex/movimento/use-cases/query-movements.use-case';
import { QueryPublicationsUseCase } from './iilex/publicacao/use-cases/query-publications.use-case';
import { ReadPublicationUseCase } from './iilex/publicacao/use-cases/read-publication.use-case';
import { VincularPedidoComProcessoUseCase } from './iilex/pedido/use-cases/vincular-pedido-com-processo.use-case';
import { SendPedidosUseCase } from './iilex/pedido/use-cases/send-pedidos.use-case';
import { SendPartesProcessuaisUseCase } from './iilex/partes-processuais/use-cases/send-partes-processuais.use-case';
import { UpdateCurrentProcessUseCase } from './iilex/processo/use-cases/update-current-process.use-case';
import { VerificarExistenciaProcessoUseCase } from './iilex/processo/use-cases/verificar-existencia-processo.use-case';
import { GetPastaIILEXUseCase } from './agenda/use-cases/get-pasta-iilex.use-case';
import { SendAgendaAutomatizationUseCase } from './agenda/use-cases/send-agenda-automatization.use-case';

import {
  CADASTRO_IILEX_GATEWAY,
  AGENDA_IILEX_GATEWAY,
  CADASTRO_LOGGER_PORT,
  CACHE_PORT,
  CONFIGURACOES_MODULO_PORT,
  ENVIRONMENT_PORT,
  FILE_STORAGE_PORT,
  IILEX_API_PORT,
  INSERT_IN_MODULE_GATEWAY,
  LOGGER_PORT,
  PATH_RESOLVER_PORT,
  PROCESSO_ERRO_PORT,
  REU_FIXED_MATCHER_PORT,
  SEND_HISTORICO_CONFIG_PORT,
  TIPO_ANDAMENTO_PORT,
} from './ports/tokens';

import type { InsertInModuleGateway } from './iilex/insercao-modulo/ports/insert-in-module.gateway';
import type { LoggerPort } from './iilex/core/ports/logger.port';
import type { AgendaIilexGateway } from './agenda/ports/agenda-iilex.gateway';
import type { ICadastroIilexGateway } from './cadastro/ports/cadastro-iilex.gateway';
import type { IEnvironmentPort } from './cadastro/ports/environment.port';
import type { IReuFixedMatcherPort } from './cadastro/ports/reu-fixed-matcher.port';
import type { CadastroLoggerPort } from './cadastro/ports/cadastro-logger';
import type { IilexApiPort } from './iilex/core/ports/iilex-api.port';
import type { FileStoragePort } from './iilex/core/ports/file-storage.port';
import type { PathResolverPort } from './iilex/core/ports/path-resolver.port';
import type { ProcessoErroPort } from './iilex/core/ports/processo-erro.port';
import type { TipoAndamentoPort } from './iilex/historico/ports/tipo-andamento.port';
import type { SendHistoricoConfigPort } from './iilex/historico/ports/send-historico-config.port';
import type { ConfiguracoesModuloPort } from './iilex/modulo/ports/configuracoes-modulo.port';
import { AgendaIilexAdapter } from '../infrastructure/agenda/agenda-iilex.adapter';

@Module({
  imports: [
    PersistenceModule,
    CacheModule.register({
      ttl: 60,
      max: 10,
    }),
    LoggingModule,
  ],
  providers: [
    {
      provide: CadastrarPessoaUseCase,
      useFactory: (
        gateway: ICadastroIilexGateway,
        env: IEnvironmentPort,
        reuMatcher: IReuFixedMatcherPort,
        logger: CadastroLoggerPort,
      ) => new CadastrarPessoaUseCase(gateway, env, reuMatcher, logger),
      inject: [
        CADASTRO_IILEX_GATEWAY,
        ENVIRONMENT_PORT,
        REU_FIXED_MATCHER_PORT,
        CADASTRO_LOGGER_PORT,
      ],
    },
    {
      provide: CadastrarAdvogadoUseCase,
      useFactory: (
        gateway: ICadastroIilexGateway,
        logger: CadastroLoggerPort,
      ) => new CadastrarAdvogadoUseCase(gateway, logger),
      inject: [CADASTRO_IILEX_GATEWAY, CADASTRO_LOGGER_PORT],
    },
    {
      provide: GetInfoByConfigurationUseCase,
      useFactory: (configuracoesPort: ConfiguracoesModuloPort) =>
        new GetInfoByConfigurationUseCase(configuracoesPort),
      inject: [CONFIGURACOES_MODULO_PORT],
    },
    { provide: IILEX_API_PORT, useClass: AxiosIilexApiAdapter },
    {
      provide: INSERT_IN_MODULE_GATEWAY,
      useClass: InsertInModuleGatewayAdapter,
    },
    {
      provide: CONFIGURACOES_MODULO_PORT,
      useClass: IilexConfiguracoesModuloAdapter,
    },
    {
      provide: AGENDA_IILEX_GATEWAY,
      useFactory: (
        queryModulesAndSubmodules: QueryModulesAndSubmodulesUseCase,
        insertInModule: InsertInModuleUseCase,
        environment: IEnvironmentPort,
      ) =>
        new AgendaIilexAdapter(
          queryModulesAndSubmodules,
          insertInModule,
          environment,
        ),
      inject: [
        QueryModulesAndSubmodulesUseCase,
        InsertInModuleUseCase,
        ENVIRONMENT_PORT,
      ],
    },
    { provide: FILE_STORAGE_PORT, useClass: NodeFileStorageAdapter },
    { provide: PATH_RESOLVER_PORT, useClass: DefaultPathResolverAdapter },
    { provide: CACHE_PORT, useClass: CacheManagerAdapter },
    { provide: LOGGER_PORT, useClass: DatabaseLoggerAdapter },
    { provide: PROCESSO_ERRO_PORT, useClass: ProcessoErroAdapter },
    { provide: TIPO_ANDAMENTO_PORT, useClass: TipoAndamentoAdapter },
    {
      provide: SEND_HISTORICO_CONFIG_PORT,
      useClass: SendHistoricoConfigAdapter,
    },
    {
      provide: SendHistorico,
      useFactory: (
        iilexApi: IilexApiPort,
        fileStorage: FileStoragePort,
        pathResolver: PathResolverPort,
        logger: LoggerPort,
        processoErro: ProcessoErroPort,
        tipoAndamento: TipoAndamentoPort,
        config: SendHistoricoConfigPort,
        sendDocumentUseCase: SendDocumentUseCase,
      ) =>
        new SendHistorico(
          iilexApi,
          fileStorage,
          pathResolver,
          logger,
          processoErro,
          tipoAndamento,
          config,
          createAttachDocumentoRunner(sendDocumentUseCase),
        ),
      inject: [
        IILEX_API_PORT,
        FILE_STORAGE_PORT,
        PATH_RESOLVER_PORT,
        LOGGER_PORT,
        PROCESSO_ERRO_PORT,
        TIPO_ANDAMENTO_PORT,
        SEND_HISTORICO_CONFIG_PORT,
        SendDocumentUseCase,
      ],
    },
    AddIdDocumentoInicialInEsperaUseCase,
    CreateDocumentStatusUseCase,
    GetCapturedDocumentsUseCase,
    GetDocumentStatusUseCase,
    GetInfoCapturedDocumentsLimitedUseCase,
    GetInfoCapturedDocumentsUseCase,
    GetInfoProcessosEmAguardoUseCase,
    GetLockedProcessesUseCase,
    SendDocumentToCaptureProcessUseCase,
    SendDocumentToEsteiraEnviadosUseCase,
    SendPastaIILEXToManagerUseCase,
    SendDocumentUseCase,
    SendHistoricoUseCase,
    {
      provide: InsertInModuleUseCase,
      useFactory: (gateway: InsertInModuleGateway, logger: LoggerPort) =>
        new InsertInModuleUseCase(gateway, logger),
      inject: [INSERT_IN_MODULE_GATEWAY, LOGGER_PORT],
    },
    {
      provide: GetPastaIILEXUseCase,
      useFactory: (gateway: AgendaIilexGateway, logger: LoggerPort) =>
        new GetPastaIILEXUseCase(gateway, logger),
      inject: [AGENDA_IILEX_GATEWAY, LOGGER_PORT],
    },
    {
      provide: SendAgendaAutomatizationUseCase,
      useFactory: (
        gateway: AgendaIilexGateway,
        getPasta: GetPastaIILEXUseCase,
        logger: LoggerPort,
      ) => new SendAgendaAutomatizationUseCase(gateway, getPasta, logger),
      inject: [AGENDA_IILEX_GATEWAY, GetPastaIILEXUseCase, LOGGER_PORT],
    },
    {
      provide: QueryModulesUseCase,
      useFactory: (api: IilexApiPort) => new QueryModulesUseCase(api),
      inject: [IILEX_API_PORT],
    },
    {
      provide: QueryFieldsAndSettingsUseCase,
      useFactory: (api: IilexApiPort) => new QueryFieldsAndSettingsUseCase(api),
      inject: [IILEX_API_PORT],
    },
    {
      provide: QueryModulesAndSubmodulesUseCase,
      useFactory: (api: IilexApiPort, logger: LoggerPort) =>
        new QueryModulesAndSubmodulesUseCase(api, logger),
      inject: [IILEX_API_PORT, LOGGER_PORT],
    },
    {
      provide: QueryModulesAndSubmodulesForV2UseCase,
      useFactory: (api: IilexApiPort, logger: LoggerPort) =>
        new QueryModulesAndSubmodulesForV2UseCase(api, logger),
      inject: [IILEX_API_PORT, LOGGER_PORT],
    },
    {
      provide: QueryMovementsUseCase,
      useFactory: (api: IilexApiPort) => new QueryMovementsUseCase(api),
      inject: [IILEX_API_PORT],
    },
    {
      provide: QueryPublicationsUseCase,
      useFactory: (api: IilexApiPort) => new QueryPublicationsUseCase(api),
      inject: [IILEX_API_PORT],
    },
    {
      provide: ReadPublicationUseCase,
      useFactory: (api: IilexApiPort) => new ReadPublicationUseCase(api),
      inject: [IILEX_API_PORT],
    },
    {
      provide: VincularPedidoComProcessoUseCase,
      useFactory: (api: IilexApiPort) =>
        new VincularPedidoComProcessoUseCase(api),
      inject: [IILEX_API_PORT],
    },
    {
      provide: SendPedidosUseCase,
      useFactory: (api: IilexApiPort) => new SendPedidosUseCase(api),
      inject: [IILEX_API_PORT],
    },
    {
      provide: SendPartesProcessuaisUseCase,
      useFactory: (
        api: IilexApiPort,
        processoErro: ProcessoErroPort,
        logger: LoggerPort,
      ) => new SendPartesProcessuaisUseCase(api, processoErro, logger),
      inject: [IILEX_API_PORT, PROCESSO_ERRO_PORT, LOGGER_PORT],
    },
    {
      provide: UpdateCurrentProcessUseCase,
      useFactory: (
        queryDados: QueryModulesAndSubmodulesUseCase,
        api: IilexApiPort,
      ) => new UpdateCurrentProcessUseCase(queryDados, api),
      inject: [QueryModulesAndSubmodulesUseCase, IILEX_API_PORT],
    },
    {
      provide: VerificarExistenciaProcessoUseCase,
      useFactory: (queryDados: QueryModulesAndSubmodulesUseCase) =>
        new VerificarExistenciaProcessoUseCase(queryDados),
      inject: [QueryModulesAndSubmodulesUseCase],
    },
    SendProcessoEmAguardoFromKurierUseCase,
    UpdateDocumentStatusUseCase,
    UpdateStatusToErroNumeroProcessoUseCase,
    UpdateStatusToProcessoComErroIILEXUseCase,
    UpdateStatusToProcessoJaCadastradoUseCase,
  ],
  exports: [
    AddIdDocumentoInicialInEsperaUseCase,
    CreateDocumentStatusUseCase,
    GetCapturedDocumentsUseCase,
    GetDocumentStatusUseCase,
    GetInfoCapturedDocumentsLimitedUseCase,
    GetInfoCapturedDocumentsUseCase,
    GetInfoProcessosEmAguardoUseCase,
    GetLockedProcessesUseCase,
    SendDocumentToCaptureProcessUseCase,
    SendDocumentToEsteiraEnviadosUseCase,
    SendPastaIILEXToManagerUseCase,
    SendDocumentUseCase,
    SendHistoricoUseCase,
    InsertInModuleUseCase,
    GetPastaIILEXUseCase,
    SendAgendaAutomatizationUseCase,
    GetInfoByConfigurationUseCase,
    QueryModulesUseCase,
    QueryFieldsAndSettingsUseCase,
    QueryModulesAndSubmodulesUseCase,
    QueryModulesAndSubmodulesForV2UseCase,
    QueryMovementsUseCase,
    QueryPublicationsUseCase,
    ReadPublicationUseCase,
    VincularPedidoComProcessoUseCase,
    SendPedidosUseCase,
    SendPartesProcessuaisUseCase,
    UpdateCurrentProcessUseCase,
    VerificarExistenciaProcessoUseCase,
    SendProcessoEmAguardoFromKurierUseCase,
    UpdateDocumentStatusUseCase,
    UpdateStatusToErroNumeroProcessoUseCase,
    UpdateStatusToProcessoComErroIILEXUseCase,
    UpdateStatusToProcessoJaCadastradoUseCase,
    CadastrarPessoaUseCase,
    CadastrarAdvogadoUseCase,
    IILEX_API_PORT,
    FILE_STORAGE_PORT,
    PATH_RESOLVER_PORT,
    CACHE_PORT,
    LOGGER_PORT,
    PROCESSO_ERRO_PORT,
    SEND_HISTORICO_CONFIG_PORT,
    TIPO_ANDAMENTO_PORT,
  ],
})
export class ApplicationModule {}
