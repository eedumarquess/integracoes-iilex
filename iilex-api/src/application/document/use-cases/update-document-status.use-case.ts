import { Inject, Injectable } from '@nestjs/common';
import { IDocumentStatusRepository } from '../ports/document-status.repository';
import { DOCUMENT_STATUS_REPOSITORY } from '../../ports/tokens';
import { Status } from '../../../domain/enums/status';
import { DocumentStatus } from '../../../domain/entities/document-status';

@Injectable()
export class UpdateDocumentStatusUseCase {
  constructor(
    @Inject(DOCUMENT_STATUS_REPOSITORY)
    private readonly documentStatusRepository: IDocumentStatusRepository,
  ) {}

  async execute(npu: string, status: Status): Promise<DocumentStatus> {
    return this.documentStatusRepository.update(npu, status);
  }
}
