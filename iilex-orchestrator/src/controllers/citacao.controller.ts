import { Controller, Post, Body } from '@nestjs/common';
import { CitacaoProducer } from '../bullmq/citacao/citacao.producer';
import { CitacaoDto } from '../common/dtos/citacao.dto';

@Controller('citacao')
export class CitacaoController {
  constructor(private readonly citacaoProducer: CitacaoProducer) {}

  @Post()
  async criarCitacao(@Body() data: CitacaoDto) {
    await this.citacaoProducer.addCitacaoJob(data);
    return { message: 'Citação enviada para processamento', data };
  }
} 