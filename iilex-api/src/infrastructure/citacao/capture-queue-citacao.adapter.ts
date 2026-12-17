import { Injectable } from '@nestjs/common';
import type {
  CaptureQueuePort,
  EnqueueCaptureParams,
} from '../../application/citacao/ports/capture-queue.port';
import { SendDocumentToCaptureProcessUseCase } from '../../application/capture/use-cases/send-document-to-capture-process.use-case';

@Injectable()
export class CaptureQueueCitacaoAdapter implements CaptureQueuePort {
  constructor(
    private readonly sendDocumentToCaptureProcess: SendDocumentToCaptureProcessUseCase,
  ) {}

  async enqueueCapture(params: EnqueueCaptureParams): Promise<unknown> {
    await this.sendDocumentToCaptureProcess.execute(
      params.npu,
      params.tribunal,
      params.portal,
      params.dataAutuacao,
      params.classeProcessual,
      params.linkProcesso ?? undefined,
      params.idTipoProc,
    );
    return undefined;
  }
}
