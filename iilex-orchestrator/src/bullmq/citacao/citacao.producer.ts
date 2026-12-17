import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { CitacaoDto } from '../../common/dtos/citacao.dto';

@Injectable()
export class CitacaoProducer {
  constructor(@InjectQueue('citacao') private readonly queue: Queue) {}

  async addCitacaoJob(data: CitacaoDto) {
    await this.queue.add('citacao', data, { attempts: 5, backoff: 60000 });
  }
} 