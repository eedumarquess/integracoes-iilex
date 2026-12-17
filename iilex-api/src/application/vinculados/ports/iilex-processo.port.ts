import type { GetInfoByConfigurationResult } from '../../iilex/modulo/ports/configuracoes-modulo.port';

export interface QueryProcessoResult {
  registros?: { registro?: Array<{ idregistro?: string }> };
}

export interface VincularParams {
  idprocesso: string;
  idvinculado: string;
  idmodulovinculado: string;
}

export interface IilexProcessoPort {
  queryProcesso(npu: string): Promise<QueryProcessoResult>;
  vincularProcessos(params: VincularParams): Promise<void>;
  getInfoByConfiguration(
    idModulo: number,
    nomeSubmodulo: string,
    campoTabela: string,
    requestString: string,
  ): Promise<GetInfoByConfigurationResult>;
}
