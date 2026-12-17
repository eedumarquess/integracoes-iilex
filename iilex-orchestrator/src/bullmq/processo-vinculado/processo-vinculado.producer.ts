import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { ProcessoVinculadoDto } from '../../common/dtos/processo-vinculado.dto';

@Injectable()
export class ProcessoVinculadoProducer {
  constructor(@InjectQueue('processo-vinculado') private readonly queue: Queue) {}

  async addProcessoVinculadoJob(data: ProcessoVinculadoDto) {
    await this.queue.add('processo-vinculado', data, { attempts: 5, backoff: 60000 });
  }
} 