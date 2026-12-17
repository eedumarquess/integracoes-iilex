import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { redisConfig } from './bullmq.config';

// Producers
import { CitacaoProducer } from './citacao/citacao.producer';
import { ProcessoVinculadoProducer } from './processo-vinculado/processo-vinculado.producer';

// Processors
import { CitacaoProcessor } from './citacao/citacao.processor';
import { ProcessoVinculadoProcessor } from './processo-vinculado/processo-vinculado.processor';

// Services
import { CitacaoService } from '../services/citacao.service';
import { ProcessoVinculadoService } from '../services/processo-vinculado.service';
import { ServicesModule } from '../services/services.module';

@Module({
  imports: [
    BullModule.forRoot(redisConfig),
    BullModule.registerQueue(
      {
        name: 'citacao',
      },
      {
        name: 'processo-vinculado',
      },
    ),
    ServicesModule,
  ],
  providers: [
    // Producers
    CitacaoProducer,
    ProcessoVinculadoProducer,
    
    // Processors
    CitacaoProcessor,
    ProcessoVinculadoProcessor,
    
    // Services
    CitacaoService,
    ProcessoVinculadoService,
  ],
  exports: [
    CitacaoProducer,
    ProcessoVinculadoProducer,
  ],
})
export class BullMQModule {} 