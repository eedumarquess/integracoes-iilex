import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IProcessoEsperaGateway } from '../../../application/capture/ports/processo-espera.gateway';
import { ProcessoEspera } from '../../../domain/entities/processo-espera';
import { ProcessoEsperaEntity } from '../entities/processo-espera.entity';
import { toProcessoEspera } from '../mappers/processo-espera.mapper';

@Injectable()
export class TypeOrmProcessoEsperaGateway implements IProcessoEsperaGateway {
  constructor(
    @InjectRepository(ProcessoEsperaEntity)
    private readonly repository: Repository<ProcessoEsperaEntity>,
  ) {}

  async getInfoProcessosEmAguardo(status: string): Promise<ProcessoEspera[]> {
    const entities = await this.repository.find({ where: { status } });
    return entities.map(toProcessoEspera);
  }

  async sendProcessoEmAguardoFromKurier(
    documentoNpu: string,
    idManager: string,
  ): Promise<void> {
    const existing = await this.repository.findOne({
      where: { npu: documentoNpu },
    });
    if (existing) {
      return;
    }

    const nextIdResult = await this.repository.query(
      'SELECT COALESCE(MAX(id), 0) + 1 AS next_id FROM app_util.acme_processos_espera',
    );
    const nextId = Number(nextIdResult?.[0]?.next_id ?? 1);

    const entity = this.repository.create({
      id: nextId,
      npu: documentoNpu,
      status: 'N\u00e3o Capturado',
      idManagerCitacao: idManager,
      idManagerInicial: null,
    });

    await this.repository.save(entity);
  }

  async addIdDocumentoInicialInEspera(
    idManagerInicial: string,
    processoNpu: string,
  ): Promise<void> {
    const existing = await this.repository.findOne({
      where: { npu: processoNpu },
    });
    if (!existing) {
      return;
    }

    existing.idManagerInicial = idManagerInicial;
    await this.repository.save(existing);
  }
}
