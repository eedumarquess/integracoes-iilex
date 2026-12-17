import { ProcessoEspera } from '../../../domain/entities/processo-espera';

export interface IProcessoEsperaGateway {
  getInfoProcessosEmAguardo(status: string): Promise<ProcessoEspera[]>;
  sendProcessoEmAguardoFromKurier(
    documentoNpu: string,
    idManager: string,
  ): Promise<void>;
  addIdDocumentoInicialInEspera(
    idManagerInicial: string,
    processoNpu: string,
  ): Promise<void>;
}
