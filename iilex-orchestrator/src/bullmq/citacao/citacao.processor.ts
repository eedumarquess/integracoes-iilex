import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { CitacaoService } from '../../services/citacao.service';

@Processor('citacao')
export class CitacaoProcessor extends WorkerHost {
  private readonly logger = new Logger(CitacaoProcessor.name);

  constructor(private readonly citacaoService: CitacaoService) {
    super();
  }

  async process(job: Job) {
    this.logger.log('Processando job de citação', {
      jobId: job.id,
      processoId: job.data.processoId,
      operation: 'processCitacaoJob',
    });

    try {
      await this.citacaoService.handleCitacao(job.data);
      
      this.logger.log('Job de citação processado com sucesso', {
        jobId: job.id,
        processoId: job.data.processoId,
        operation: 'processCitacaoJob',
      });
    } catch (error) {
      this.logger.error(
        `Erro ao processar job de citação: ${error.message}`,
        error.stack,
        {
          jobId: job.id,
          processoId: job.data.processoId,
          operation: 'processCitacaoJob',
        },
      );
      throw error;
    }
  }
} 