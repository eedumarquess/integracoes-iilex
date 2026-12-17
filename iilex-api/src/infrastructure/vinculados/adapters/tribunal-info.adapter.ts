import { Injectable } from '@nestjs/common';
import { obterInformacoesTribunal } from '../../shared/tribunal-mapper';
import {
  TribunalInfoPort,
  TribunalInfoResult,
} from '../../../application/vinculados/ports/tribunal-info.port';

@Injectable()
export class TribunalInfoAdapter implements TribunalInfoPort {
  async getByNpu(npu: string): Promise<TribunalInfoResult> {
    const infoTribunal = obterInformacoesTribunal(undefined, npu);

    if (!infoTribunal) {
      return {
        ok: false,
        message:
          'Processo não encontrado ou não contemplado (segunda instância)',
      };
    }

    return {
      ok: true,
      tribunal: infoTribunal.tribunal,
      portal: infoTribunal.portal,
      uf: infoTribunal.uf,
      isSegundaInstancia: infoTribunal.isSegundaInstancia,
      temMultiplosPortais: infoTribunal.temMultiplosPortais,
      portaisDisponiveis: infoTribunal.portaisDisponiveis,
      portalRecomendado: infoTribunal.temMultiplosPortais
        ? 'TODOS'
        : infoTribunal.portal,
    };
  }
}
