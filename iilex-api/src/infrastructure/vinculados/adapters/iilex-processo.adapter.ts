import { Injectable } from '@nestjs/common';
import {
  IilexProcessoPort,
  QueryProcessoResult,
  VincularParams,
} from '../../../application/vinculados/ports/iilex-processo.port';
import { IilexService } from '../../../modules/iilex/iilex.service';

@Injectable()
export class IilexProcessoAdapter implements IilexProcessoPort {
  constructor(private readonly iilexService: IilexService) {}

  async queryProcesso(npu: string): Promise<QueryProcessoResult> {
    return this.iilexService.queryModulesAndSubmodules({
      module: 1,
      params: { texto1: `'${npu}'` },
    });
  }

  async vincularProcessos(params: VincularParams): Promise<void> {
    await this.iilexService.vincularPedidoComProcesso({
      idprocesso: params.idprocesso,
      idvinculado: params.idvinculado,
      idmodulovinculado: params.idmodulovinculado,
    });
  }

  async getInfoByConfiguration(
    idModulo: number,
    nomeSubmodulo: string,
    campoTabela: string,
    requestString: string,
  ) {
    return this.iilexService.getInfoByConfiguration(
      idModulo,
      nomeSubmodulo,
      campoTabela,
      requestString,
    );
  }
}
