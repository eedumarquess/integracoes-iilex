import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IDocumentRepository } from '../../../application/document/ports/document.repository';
import { CapturedDocument } from '../../../domain/entities/captured-document';
import { CapturedDocumentEntity } from '../entities/captured-document.entity';
import { toCapturedDocument } from '../mappers/captured-document.mapper';

@Injectable()
export class TypeOrmDocumentRepository implements IDocumentRepository {
  constructor(
    @InjectRepository(CapturedDocumentEntity)
    private readonly repository: Repository<CapturedDocumentEntity>,
  ) {}

  async getInfoCapturedDocuments(): Promise<CapturedDocument[]> {
    const entities = await this.repository.find();
    return entities.map(toCapturedDocument);
  }

  async getInfoCapturedDocumentsLimited(
    limit: number,
  ): Promise<CapturedDocument[]> {
    const entities = await this.repository.find({ take: limit });
    return entities.map(toCapturedDocument);
  }

  async getCapturedDocuments(): Promise<CapturedDocument[]> {
    const entities = await this.repository.find();
    return entities.map(toCapturedDocument);
  }
}
