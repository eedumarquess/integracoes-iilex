import { CapturedDocument } from '../../../domain/entities/captured-document';

export interface IDocumentRepository {
  getInfoCapturedDocuments(): Promise<CapturedDocument[]>;
  getInfoCapturedDocumentsLimited(limit: number): Promise<CapturedDocument[]>;
  getCapturedDocuments(): Promise<CapturedDocument[]>;
}
