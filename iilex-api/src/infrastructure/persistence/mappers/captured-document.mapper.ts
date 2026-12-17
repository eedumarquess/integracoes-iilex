import { CapturedDocument } from '../../../domain/entities/captured-document';
import { CapturedDocumentEntity } from '../entities/captured-document.entity';

export const toCapturedDocument = (
  entity: CapturedDocumentEntity,
): CapturedDocument => ({
  idDocumento: entity.idDocumento,
  processoJudicial: entity.processoJudicial,
  partesProcessuais: entity.partesProcessuais,
});
