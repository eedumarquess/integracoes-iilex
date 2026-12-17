import { Inject, Injectable } from '@nestjs/common';
import { IDocumentStatusRepository } from '../../document/ports/document-status.repository';
import { DOCUMENT_STATUS_REPOSITORY } from '../../ports/tokens';
import { Status } from '../../../domain/enums/status';
import { DocumentStatus } from '../../../domain/entities/document-status';

@Injectable()
export class GetLockedProcessesUseCase {
  constructor(
    @Inject(DOCUMENT_STATUS_REPOSITORY)
    private readonly documentStatusRepository: IDocumentStatusRepository,
  ) {}

  async execute(): Promise<DocumentStatus[]> {
    return this.documentStatusRepository.findLocked(
      Status.EM_PROCESSAMENTO_LOCK,
    );
  }
}
