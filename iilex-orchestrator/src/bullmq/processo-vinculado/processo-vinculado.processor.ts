import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { ProcessoVinculadoService } from '../../services/processo-vinculado.service';

@Processor('processo-vinculado')
export class ProcessoVinculadoProcessor extends WorkerHost {
  private readonly logger = new Logger(ProcessoVinculadoProcessor.name);

  constructor(private readonly processoVinculadoService: ProcessoVinculadoService) {
    super();
  }

  async process(job: Job) {
    this.logger.log('Processando job de processo vinculado', {
      jobId: job.id,
      processoId: job.data.processoId,
      operation: 'processProcessoVinculadoJob',
    });

    try {
      await this.processoVinculadoService.handleProcessoVinculado(job.data);
      
      this.logger.log('Job de processo vinculado processado com sucesso', {
        jobId: job.id,
        processoId: job.data.processoId,
        operation: 'processProcessoVinculadoJob',
      });
    } catch (error) {
      this.logger.error(
        `Erro ao processar job de processo vinculado: ${error.message}`,
        error.stack,
        {
          jobId: job.id,
          processoId: job.data.processoId,
          operation: 'processProcessoVinculadoJob',
        },
      );
      throw error;
    }
  }
} 