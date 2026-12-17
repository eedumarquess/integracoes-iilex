import type { GetInfoByConfigurationResult } from '../../iilex/modulo/ports/configuracoes-modulo.port';

export interface IilexAcmePort {
  verificarExistenciaProcesso(npu: string): Promise<boolean>;
  insertInModule(input: {
    module: string | number;
    params: Record<string, unknown>;
    idDocumento?: string;
  }): Promise<Record<string, unknown>>;
  sendHistorico(
    params: Record<string, unknown>,
    filePath: string,
    idDocumento?: string,
  ): Promise<unknown>;
  sendPartesProcessuais(
    params: Record<string, unknown>,
    idDocumento?: string,
  ): Promise<unknown>;
  getInfoByConfiguration(
    idModulo: number,
    nomeSubmodulo: string,
    campoTabela: string,
    requestString: string,
  ): Promise<GetInfoByConfigurationResult>;
  queryModulesAndSubmodules(input: {
    module: number;
    params: Record<string, any>;
  }): Promise<any>;
  queryFieldsAndSettings(idModulo: number): Promise<any>;
  vincularPedidoComProcesso(params: Record<string, any>): Promise<any>;
}
