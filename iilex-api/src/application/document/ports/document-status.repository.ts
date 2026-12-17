import { DocumentStatus } from '../../../domain/entities/document-status';
import { Status } from '../../../domain/enums/status';

export interface IDocumentStatusRepository {
  create(npu: string, status: Status): Promise<DocumentStatus>;
  update(npu: string, status: Status): Promise<DocumentStatus>;
  findByNpu(npu: string): Promise<DocumentStatus | null>;
  findLocked(status: Status): Promise<DocumentStatus[]>;
}
