import { Module, forwardRef } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { BullMQModule } from '../bullmq/bullmq.module';

// Services
import { CitacaoService } from './citacao.service';
import { ProcessoVinculadoService } from './processo-vinculado.service';
import { ProcessoCheckerService } from './processo-checker.service';
import { PollingService } from './polling.service';
import { ApiIntegrationService } from './api-integration.service';
import { IilexService } from './iilex.service';

// Repositories
import { CitacoesPendentesRepository } from '../repositories/citacoes-pendentes.repository';
import { VinculosPendentesRepository } from '../repositories/vinculos-pendentes.repository';

@Module({
  imports: [
    DatabaseModule,
    forwardRef(() => BullMQModule), 
  ],
  providers: [
    // Services
    CitacaoService,
    ProcessoVinculadoService,
    ProcessoCheckerService,
    PollingService,
    ApiIntegrationService,
    IilexService,
    
    // Repositories
    CitacoesPendentesRepository,
    VinculosPendentesRepository,
  ],
  exports: [
    CitacaoService,
    ProcessoVinculadoService,
    ProcessoCheckerService,
    PollingService,
    ApiIntegrationService,
    IilexService,
    CitacoesPendentesRepository,
    VinculosPendentesRepository,
  ],
})
export class ServicesModule {} 