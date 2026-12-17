import { Inject, Injectable } from '@nestjs/common';
import { IDocumentStatusRepository } from '../ports/document-status.repository';
import { DOCUMENT_STATUS_REPOSITORY } from '../../ports/tokens';
import { DocumentStatus } from '../../../domain/entities/document-status';

@Injectable()
export class GetDocumentStatusUseCase {
  constructor(
    @Inject(DOCUMENT_STATUS_REPOSITORY)
    private readonly documentStatusRepository: IDocumentStatusRepository,
  ) {}

  async execute(npu: string): Promise<DocumentStatus | null> {
    return this.documentStatusRepository.findByNpu(npu);
  }
}
