import { Module } from '@nestjs/common';
import { CadastroService } from './cadastro.service';
import { ApplicationModule } from '../../application/application.module';
import { LoggingModule } from '../../infrastructure/logging/logging.module';

@Module({
  imports: [ApplicationModule, LoggingModule],
  providers: [CadastroService],
  exports: [CadastroService],
})
export class CadastroModule {}
