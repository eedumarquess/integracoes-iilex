import { Injectable } from '@nestjs/common';
import { obterInformacoesTribunal } from '../shared/tribunal-mapper';
import type { TribunalResolverPort } from '../../application/citacao/ports/tribunal-resolver.port';
import type { TribunalInfo } from '../../domain/citacao/tribunal-info';

@Injectable()
export class TribunalResolverAdapter implements TribunalResolverPort {
  resolveByNpu(npu: string): TribunalInfo | null {
    const result = obterInformacoesTribunal(undefined, npu);
    if (!result) return null;
    return {
      tribunal: result.tribunal,
      portal: result.portal,
      uf: result.uf,
      isSegundaInstancia: result.isSegundaInstancia,
      temMultiplosPortais: result.temMultiplosPortais,
      portaisDisponiveis: result.portaisDisponiveis ?? [],
      portalRecomendado: result.temMultiplosPortais ? 'TODOS' : result.portal,
    };
  }
}
