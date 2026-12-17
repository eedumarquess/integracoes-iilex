import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IPreCapFilaGateway } from '../../../application/capture/ports/pre-cap-fila.gateway';
import { PreCapFilaEntity } from '../entities/pre-cap-fila.entity';

@Injectable()
export class TypeOrmPreCapFilaGateway implements IPreCapFilaGateway {
  constructor(
    @InjectRepository(PreCapFilaEntity)
    private readonly repository: Repository<PreCapFilaEntity>,
  ) {}

  async sendDocumentToCaptureProcess(
    nProcesso: string,
    tribunal?: string,
    portal?: string,
    dataAutuacao?: Date,
    classeProcessual?: string,
    linkProcesso?: string,
    idTipoProc?: number,
    idParamManager?: number,
  ): Promise<void> {
    const nextIdResult = await this.repository.query(
      'SELECT COALESCE(MAX(id_captura), 0) + 1 AS next_id FROM app_util.pre_cap_fila',
    );
    const nextId = Number(nextIdResult?.[0]?.next_id ?? 1);

    const now = new Date();

    const entity = this.repository.create({
      idCaptura: nextId,
      nProcesso,
      dataAutuacao: dataAutuacao ?? now,
      dataCaptura: now,
      idParamPesquisa: 721,
      portal: portal ?? '',
      tribunal: tribunal ?? '',
      idStatus: 2020,
      idDocumento: null,
      linkProcesso: linkProcesso ?? null,
      idParamManager: idParamManager ?? 4,
      idTipoProc: idTipoProc ?? null,
      classeProcessual: classeProcessual ?? null,
      dataAtualizacao: now,
    });

    await this.repository.save(entity);
  }
}
