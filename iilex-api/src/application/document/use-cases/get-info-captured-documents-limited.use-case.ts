import { Inject, Injectable } from '@nestjs/common';
import { IDocumentRepository } from '../ports/document.repository';
import { DOCUMENT_REPOSITORY } from '../../ports/tokens';
import { CapturedDocument } from '../../../domain/entities/captured-document';

@Injectable()
export class GetInfoCapturedDocumentsLimitedUseCase {
  constructor(
    @Inject(DOCUMENT_REPOSITORY)
    private readonly documentRepository: IDocumentRepository,
  ) {}

  async execute(limit = 10): Promise<CapturedDocument[]> {
    return this.documentRepository.getInfoCapturedDocumentsLimited(limit);
  }
}
