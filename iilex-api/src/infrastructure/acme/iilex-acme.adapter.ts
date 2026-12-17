import { Injectable } from '@nestjs/common';
import type { IilexAcmePort } from '../../application/acme/ports';
import type { GetInfoByConfigurationResult } from '../../application/iilex/modulo/ports/configuracoes-modulo.port';
import { IilexService } from '../../modules/iilex/iilex.service';

@Injectable()
export class IilexAcmeAdapter implements IilexAcmePort {
  constructor(private readonly iilexService: IilexService) {}

  verificarExistenciaProcesso(npu: string): Promise<boolean> {
    return this.iilexService.verificarExistenciaProcesso(npu);
  }

  insertInModule(input: {
    module: string | number;
    params: Record<string, unknown>;
    idDocumento?: string;
  }): Promise<Record<string, unknown>> {
    return this.iilexService.insertInModule(input);
  }

  sendHistorico(
    params: Record<string, unknown>,
    filePath: string,
    idDocumento?: string,
  ): Promise<unknown> {
    return this.iilexService.sendHistorico(params, filePath, idDocumento);
  }

  sendPartesProcessuais(
    params: Record<string, unknown>,
    idDocumento?: string,
  ): Promise<unknown> {
    return this.iilexService.sendPartesProcessuais(params, idDocumento);
  }

  getInfoByConfiguration(
    idModulo: number,
    nomeSubmodulo: string,
    campoTabela: string,
    requestString: string,
  ): Promise<GetInfoByConfigurationResult> {
    return this.iilexService.getInfoByConfiguration(
      idModulo,
      nomeSubmodulo,
      campoTabela,
      requestString,
    );
  }

  queryModulesAndSubmodules(input: {
    module: number;
    params: Record<string, any>;
  }): Promise<any> {
    return this.iilexService.queryModulesAndSubmodules(input);
  }

  queryFieldsAndSettings(idModulo: number): Promise<any> {
    return this.iilexService.queryFieldsAndSettings(idModulo);
  }

  vincularPedidoComProcesso(params: Record<string, any>): Promise<any> {
    return this.iilexService.vincularPedidoComProcesso(params);
  }
}
