import { Injectable } from '@nestjs/common';
import type {
  IilexCitacaoPort,
  QueryProcessResult,
  HistoricoCitacaoInput,
} from '../../application/citacao/ports/iilex-citacao.port';
import { IilexService } from '../../modules/iilex/iilex.service';

@Injectable()
export class IilexCitacaoAdapter implements IilexCitacaoPort {
  constructor(private readonly iilexService: IilexService) {}

  async queryProcessByNpu(npu: string): Promise<QueryProcessResult> {
    const raw = await this.iilexService.queryModulesAndSubmodules({
      module: 1,
      params: { texto1: `'${npu}'` },
    });
    const registros = raw?.registros?.registro;
    const exists = Array.isArray(registros) && registros.length > 0;
    if (!exists) {
      return { exists: false };
    }
    const first = registros[0];
    const idProcesso =
      first?.idregistro != null ? String(first.idregistro) : null;
    if (idProcesso == null || idProcesso === '') {
      throw new Error(
        `IilexCitacaoAdapter: exists=true mas idregistro ausente para npu=${npu}`,
      );
    }
    return { exists: true, idProcesso };
  }

  async updateProcess(
    npu: string,
    payload: { data12: string; idtabaux1: string },
  ): Promise<void> {
    await this.iilexService.updateCurrentProcess(npu, {
      data12: payload.data12,
      idtabaux1: payload.idtabaux1,
    });
  }

  async sendHistorico(
    input: HistoricoCitacaoInput,
    sourcePath: string,
  ): Promise<void> {
    const params: Record<string, unknown> = {
      Data_do_histórico: input.Data_do_histórico,
      Data_do_Cadastro: input.Data_do_Cadastro,
      Usuário_cadastro: input.Usuário_cadastro,
      Descrição: input.Descrição,
      Farol: input.Farol,
      Histórico: input.Histórico,
      idprocesso: input.idprocesso,
      tipoArquivoId: input.tipoArquivoId,
    };
    await this.iilexService.sendHistorico(
      params as Record<string, any>,
      sourcePath,
    );
  }

  async getIdTabAux1ByFormaRecebimento(forma: string): Promise<string> {
    try {
      const result = await this.iilexService.getInfoByConfiguration(
        1,
        'judicial',
        'idtabaux1',
        forma,
      );
      if (result.found) {
        return String(result.id);
      }
      return (result as { found: false; value: string }).value ?? '';
    } catch {
      return '';
    }
  }
}
