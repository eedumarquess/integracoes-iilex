import { Injectable } from '@nestjs/common';
import { ProcessoErroPort } from '../../../application/iilex/core/ports/processo-erro.port';
import { UpdateStatusToProcessoComErroIILEXUseCase } from '../../../application/process/use-cases/update-status-to-processo-com-erro-iilex.use-case';

@Injectable()
export class ProcessoErroAdapter implements ProcessoErroPort {
  constructor(
    private readonly updateStatusToProcessoComErroIILEX: UpdateStatusToProcessoComErroIILEXUseCase,
  ) {}

  async marcarErroIilex(idDocumento: string): Promise<void> {
    await this.updateStatusToProcessoComErroIILEX.execute(idDocumento);
  }
}
