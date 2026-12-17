import { DocumentStatus } from '../../../domain/entities/document-status';
import { DocumentStatusEntity } from '../entities/document-status.entity';

export const toDocumentStatus = (
  entity: DocumentStatusEntity,
): DocumentStatus => ({
  id: entity.id,
  npu: entity.npu,
  status: entity.status,
  createdAt: entity.createdAt,
  updatedAt: entity.updatedAt,
});
