import { Inject, Injectable } from '@nestjs/common';
import { SendHistoricoResult } from '../dto/send-historico-result.dto';
import { toSendHistoricoInput } from '../mappers/iilex-historico.mapper';
import { SendHistorico } from './send-historico';

/**
 * Contrato público do Send Historico (handler Nest).
 * Chamadores (IilexService, Acme, Citacao) dependem desta interface.
 */
export interface SendHistoricoUseCaseContract {
  execute(
    params: Record<string, unknown>,
    filePath: string,
    idDocumento?: string,
  ): Promise<SendHistoricoResult>;
}

/**
 * Provider Nest: injeta dependências, transforma params/filePath em input e delega ao use case puro.
 * Mantém o nome SendHistoricoUseCase para compatibilidade com IilexService e demais chamadores.
 */
@Injectable()
export class SendHistoricoUseCase implements SendHistoricoUseCaseContract {
  constructor(
    @Inject(SendHistorico)
    private readonly sendHistorico: SendHistorico,
  ) {}

  async execute(
    params: Record<string, unknown>,
    filePath: string,
    idDocumento?: string,
  ): Promise<SendHistoricoResult> {
    const input = toSendHistoricoInput(
      params as Record<string, unknown>,
      filePath,
      idDocumento,
    );
    return this.sendHistorico.execute(input);
  }
}
