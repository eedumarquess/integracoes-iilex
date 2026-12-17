import { Injectable } from '@nestjs/common';
import type {
  CaptureProcessPort,
  EnqueueCaptureInput,
} from '../../../application/vinculados/ports/capture-process.port';
import { SendDocumentToCaptureProcessUseCase } from '../../../application/capture/use-cases/send-document-to-capture-process.use-case';

@Injectable()
export class CaptureProcessAdapter implements CaptureProcessPort {
  constructor(
    private readonly sendDocumentToCaptureProcess: SendDocumentToCaptureProcessUseCase,
  ) {}

  async enqueueCapture(input: EnqueueCaptureInput): Promise<void> {
    await this.sendDocumentToCaptureProcess.execute(
      input.nProcesso,
      input.tribunal,
      input.portal,
      input.dataAutuacao,
      input.classeProcessual,
      input.linkProcesso,
      input.idTipoProc,
    );
  }
}
