import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IDocumentStatusRepository } from '../../../application/document/ports/document-status.repository';
import { DocumentStatus } from '../../../domain/entities/document-status';
import { Status } from '../../../domain/enums/status';
import { DocumentStatusEntity } from '../entities/document-status.entity';
import { toDocumentStatus } from '../mappers/document-status.mapper';

@Injectable()
export class TypeOrmDocumentStatusRepository
  implements IDocumentStatusRepository
{
  constructor(
    @InjectRepository(DocumentStatusEntity)
    private readonly repository: Repository<DocumentStatusEntity>,
  ) {}

  async create(npu: string, status: Status): Promise<DocumentStatus> {
    const entity = this.repository.create({ npu, status });
    const saved = await this.repository.save(entity);
    return toDocumentStatus(saved);
  }

  async update(npu: string, status: Status): Promise<DocumentStatus> {
    const entity = await this.repository.findOne({ where: { npu } });
    if (!entity) {
      throw new NotFoundException(
        `Document status record with NPU ${npu} not found.`,
      );
    }

    entity.status = status;
    const saved = await this.repository.save(entity);
    return toDocumentStatus(saved);
  }

  async findByNpu(npu: string): Promise<DocumentStatus | null> {
    const entity = await this.repository.findOne({ where: { npu } });
    return entity ? toDocumentStatus(entity) : null;
  }

  async findLocked(status: Status): Promise<DocumentStatus[]> {
    const entities = await this.repository.find({ where: { status } });
    return entities.map(toDocumentStatus);
  }
}
