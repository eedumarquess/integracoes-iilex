import { Module } from '@nestjs/common';
import { ApplicationModule } from '../../application/application.module';
import { DatabaseController } from './database.controller';
import { LoggingModule } from '../logging/logging.module';

@Module({
  imports: [ApplicationModule, LoggingModule],
  controllers: [DatabaseController],
})
export class DatabaseModule {}
