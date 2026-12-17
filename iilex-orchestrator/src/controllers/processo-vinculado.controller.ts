import { Controller, Post, Body } from '@nestjs/common';
import { ProcessoVinculadoProducer } from '../bullmq/processo-vinculado/processo-vinculado.producer';
import { ProcessoVinculadoDto } from '../common/dtos/processo-vinculado.dto';

@Controller('processo-vinculado')
export class ProcessoVinculadoController {
  constructor(private readonly processoVinculadoProducer: ProcessoVinculadoProducer) {}

  @Post()
  async criarProcessoVinculado(@Body() data: ProcessoVinculadoDto) {
    await this.processoVinculadoProducer.addProcessoVinculadoJob(data);
    return { message: 'Processo vinculado enviado para processamento', data };
  }
} 