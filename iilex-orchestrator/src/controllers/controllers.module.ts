import { Module } from '@nestjs/common';
import { CitacaoController } from './citacao.controller';
import { ProcessoVinculadoController } from './processo-vinculado.controller';
import { BullMQModule } from '../bullmq/bullmq.module';

@Module({
  imports: [BullMQModule],
  controllers: [CitacaoController, ProcessoVinculadoController],
})
export class ControllersModule {} 