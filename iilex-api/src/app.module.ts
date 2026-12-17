import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppService } from './app.service';
import { AcmeModule } from './modules/acme/acme.module';
import { IilexModule } from './modules/iilex/iilex.module';
import { AppController } from './app.controller';
import { CitacaoModule } from './modules/citacao/citacao.module';
import { CadastroModule } from './modules/cadastro/cadastro.module';
import { DatabaseModule } from './infrastructure/database/database.module';
import { AgendaModule } from './modules/agenda/agenda.module';
import { VinculadosModule } from './modules/vinculados/vinculados.module';
import { LoggingModule } from './infrastructure/logging/logging.module';
import configuration from './infrastructure/config/configuration';
import { getDatabaseConfig } from './infrastructure/config/database.config';
import { AuditLogEntity } from './infrastructure/persistence/entities/audit-log.entity';
import { CapturedDocumentEntity } from './infrastructure/persistence/entities/captured-document.entity';
import { DocumentLogEntity } from './infrastructure/persistence/entities/document-log.entity';
import { DocumentStatusEntity } from './infrastructure/persistence/entities/document-status.entity';
import { PreCapFilaEntity } from './infrastructure/persistence/entities/pre-cap-fila.entity';
import { ProcessoEsperaEntity } from './infrastructure/persistence/entities/processo-espera.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [configuration],
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        ...getDatabaseConfig(configService),
        entities: [
          CapturedDocumentEntity,
          DocumentStatusEntity,
          DocumentLogEntity,
          AuditLogEntity,
          ProcessoEsperaEntity,
          PreCapFilaEntity,
        ],
      }),
    }),
    ScheduleModule.forRoot(),
    LoggingModule,
    IilexModule,
    AcmeModule,
    CadastroModule,
    DatabaseModule,
    CitacaoModule,
    AgendaModule,
    VinculadosModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
