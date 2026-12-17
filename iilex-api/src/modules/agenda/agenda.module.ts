import { Module } from '@nestjs/common';
import { AgendaService } from './agenda.service';
import { ApplicationModule } from '../../application/application.module';

@Module({
  imports: [ApplicationModule],
  providers: [AgendaService],
  exports: [AgendaService],
})
export class AgendaModule {}
