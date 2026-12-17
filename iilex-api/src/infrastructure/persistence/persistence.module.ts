import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  CADASTRO_IILEX_GATEWAY,
  CADASTRO_LOGGER_PORT,
  DOCUMENT_REPOSITORY,
  DOCUMENT_STATUS_REPOSITORY,
  DOCUMENTO_CRITERIO_GATEWAY,
  ENVIRONMENT_PORT,
  ESTEIRA_GATEWAY,
  PRE_CAP_FILA_GATEWAY,
  PROCESSO_ESPERA_GATEWAY,
  REU_FIXED_MATCHER_PORT,
  REU_FIXED_RULES_PORT,
} from '../../application/ports/tokens';
import { CadastroLoggerAdapter } from '../config/cadastro-logger.adapter';
import { EnvironmentAdapter } from '../config/environment.adapter';
import { ReuFixedMatcherAdapter } from '../config/reu-fixed-matcher.adapter';
import { ReuFixedRulesFromConfigAdapter } from '../config/reu-fixed-rules.config';
import { LoggingModule } from '../logging/logging.module';
import { AuditLogEntity } from './entities/audit-log.entity';
import { CapturedDocumentEntity } from './entities/captured-document.entity';
import { DocumentLogEntity } from './entities/document-log.entity';
import { DocumentStatusEntity } from './entities/document-status.entity';
import { PreCapFilaEntity } from './entities/pre-cap-fila.entity';
import { ProcessoEsperaEntity } from './entities/processo-espera.entity';
import { StubDocumentoCriterioGateway } from './gateways/stub-documento-criterio.gateway';
import { StubEsteiraGateway } from './gateways/stub-esteira.gateway';
import { IilexCadastroGateway } from './gateways/iilex-cadastro.gateway';
import { TypeOrmPreCapFilaGateway } from './gateways/typeorm-pre-cap-fila.gateway';
import { TypeOrmProcessoEsperaGateway } from './gateways/typeorm-processo-espera.gateway';
import { TypeOrmDocumentRepository } from './repositories/typeorm-document.repository';
import { TypeOrmDocumentStatusRepository } from './repositories/typeorm-document-status.repository';
import { IilexModule } from '../../modules/iilex/iilex.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CapturedDocumentEntity,
      DocumentStatusEntity,
      DocumentLogEntity,
      AuditLogEntity,
      ProcessoEsperaEntity,
      PreCapFilaEntity,
    ]),
    IilexModule,
    LoggingModule,
  ],
  providers: [
    { provide: DOCUMENT_REPOSITORY, useClass: TypeOrmDocumentRepository },
    {
      provide: DOCUMENT_STATUS_REPOSITORY,
      useClass: TypeOrmDocumentStatusRepository,
    },
    {
      provide: PROCESSO_ESPERA_GATEWAY,
      useClass: TypeOrmProcessoEsperaGateway,
    },
    { provide: PRE_CAP_FILA_GATEWAY, useClass: TypeOrmPreCapFilaGateway },
    { provide: ESTEIRA_GATEWAY, useClass: StubEsteiraGateway },
    {
      provide: DOCUMENTO_CRITERIO_GATEWAY,
      useClass: StubDocumentoCriterioGateway,
    },
    { provide: CADASTRO_IILEX_GATEWAY, useClass: IilexCadastroGateway },
    { provide: ENVIRONMENT_PORT, useClass: EnvironmentAdapter },
    { provide: REU_FIXED_RULES_PORT, useClass: ReuFixedRulesFromConfigAdapter },
    { provide: REU_FIXED_MATCHER_PORT, useClass: ReuFixedMatcherAdapter },
    { provide: CADASTRO_LOGGER_PORT, useClass: CadastroLoggerAdapter },
  ],
  exports: [
    DOCUMENT_REPOSITORY,
    DOCUMENT_STATUS_REPOSITORY,
    PROCESSO_ESPERA_GATEWAY,
    PRE_CAP_FILA_GATEWAY,
    ESTEIRA_GATEWAY,
    DOCUMENTO_CRITERIO_GATEWAY,
    CADASTRO_IILEX_GATEWAY,
    ENVIRONMENT_PORT,
    REU_FIXED_RULES_PORT,
    REU_FIXED_MATCHER_PORT,
    CADASTRO_LOGGER_PORT,
  ],
})
export class PersistenceModule {}
