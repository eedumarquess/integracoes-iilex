import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseLoggerService } from './databaseLogger.service';
import { AuditLoggerService } from './audit-logger.service';
import { LogSanitizerService } from './log-sanitizer.service';
import { CorrelationIdInterceptor } from './correlation-id.interceptor';
import { CorrelationIdService } from './correlation-id.service';
import { DocumentLogEntity } from '../persistence/entities/document-log.entity';
import { AuditLogEntity } from '../persistence/entities/audit-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([DocumentLogEntity, AuditLogEntity])],
  providers: [
    DatabaseLoggerService,
    AuditLoggerService,
    LogSanitizerService,
    CorrelationIdService,
    CorrelationIdInterceptor,
  ],
  exports: [
    DatabaseLoggerService,
    AuditLoggerService,
    LogSanitizerService,
    CorrelationIdService,
    CorrelationIdInterceptor,
  ],
})
export class LoggingModule {}
