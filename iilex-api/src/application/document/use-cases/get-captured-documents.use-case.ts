import { Inject, Injectable } from '@nestjs/common';
import { IDocumentRepository } from '../ports/document.repository';
import { DOCUMENT_REPOSITORY } from '../../ports/tokens';
import { CapturedDocument } from '../../../domain/entities/captured-document';

@Injectable()
export class GetCapturedDocumentsUseCase {
  constructor(
    @Inject(DOCUMENT_REPOSITORY)
    private readonly documentRepository: IDocumentRepository,
  ) {}

  async execute(): Promise<CapturedDocument[]> {
    return this.documentRepository.getCapturedDocuments();
  }
}
