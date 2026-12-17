import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { DatabaseModule } from './database/database.module';
import { BullMQModule } from './bullmq/bullmq.module';
import { ServicesModule } from './services/services.module';
import { ControllersModule } from './controllers/controllers.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    DatabaseModule, 
    BullMQModule, 
    ServicesModule, 
    ControllersModule
  ],
})
export class AppModule {} 