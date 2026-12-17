import {
  TribunalMapping,
  TribunalMapConfig,
  TribunalResult,
} from '../../domain/tribunal/tribunal.interface';

// Mapeamento de tribunais por UF
const TRIBUNAL_MAP: TribunalMapConfig = {
  // Justiça Federal
  '4.01': { tribunal: 'TRF1', portal: 'PJE' },
  '4.02': { tribunal: 'TRF2', portal: 'EPROC' },
  '4.03': { tribunal: 'TRF3', portal: 'PJE' },
  '4.04': { tribunal: 'TRF4', portal: 'EPROC' },
  '4.05': { tribunal: 'TRF5', portal: 'PJE' },
  '4.06': { tribunal: 'TRF6', portal: 'EPROC' },

  // Justiça Estadual / DFT
  '8.01': { tribunal: 'TJAC', portal: 'EPROC' },
  '8.02': { tribunal: 'TJAL', portal: 'ESAJ' },
  '8.03': { tribunal: 'TJAP', portal: 'PJE' },
  '8.04': { tribunal: 'TJAM', portal: 'ESAJ' },
  '8.05': [
    { tribunal: 'TJBA', portal: 'PJE' },
    { tribunal: 'TJBA', portal: 'PROJUDI' },
  ],
  '8.06': [
    { tribunal: 'TJCE', portal: 'ESAJ' },
    { tribunal: 'TJCE', portal: 'PJE' },
  ],
  '8.07': { tribunal: 'TJDFT', portal: 'PJE' },
  '8.08': { tribunal: 'TJES', portal: 'PJE' },
  '8.09': { tribunal: 'TJGO', portal: 'PROJUDI' },
  '8.10': { tribunal: 'TJMA', portal: 'PJE' },
  '8.11': { tribunal: 'TJMT', portal: 'PJE' },
  '8.12': { tribunal: 'TJMS', portal: 'ESAJ' },
  '8.13': [
    { tribunal: 'TJMG', portal: 'PJE' },
    { tribunal: 'TJMG', portal: 'EPROC' },
  ],
  '8.14': { tribunal: 'TJPA', portal: 'PJE' },
  '8.15': { tribunal: 'TJPB', portal: 'PJE' },
  '8.16': { tribunal: 'TJPR', portal: 'PROJUDI' },
  '8.17': { tribunal: 'TJPE', portal: 'PJE' },
  '8.18': { tribunal: 'TJPI', portal: 'PJE' },
  '8.19': { tribunal: 'TJRJ', portal: 'PJE' },
  '8.20': { tribunal: 'TJRN', portal: 'PJE' },
  '8.21': { tribunal: 'TJRS', portal: 'EPROC' },
  '8.22': { tribunal: 'TJRO', portal: 'PJE' },
  '8.23': { tribunal: 'TJRR', portal: 'PJE' },
  '8.24': { tribunal: 'TJSC', portal: 'EPROC' },
  '8.25': { tribunal: 'TJSE', portal: 'PROPRIO' },
  '8.26': { tribunal: 'TJSP', portal: 'ESAJ' },
  '8.27': { tribunal: 'TJTO', portal: 'EPROC' },
};

export function isSegundaInstancia(npu: string): boolean {
  if (!npu) return false;
  const numeros = npu.replace(/\D/g, '');
  const lastFourDigits = numeros.slice(-4);
  if (lastFourDigits === '0000') return true;
  const lastFourAsNumber = parseInt(lastFourDigits, 10);
  if (lastFourAsNumber >= 7000 && lastFourAsNumber <= 9999) return true;
  return false;
}

export function extrairUfDoNPU(npu: string): string | null {
  if (!npu) return null;
  const numeros = npu.replace(/\D/g, '');
  if (numeros.length < 20) return null;
  const primeiroDigito = numeros.charAt(0);
  let uf: string;
  if (primeiroDigito === '1') {
    uf = numeros.substring(14, 16);
  } else if (primeiroDigito === '0') {
    uf = numeros.substring(14, 16);
  } else {
    uf = numeros.substring(7, 9);
  }
  if (primeiroDigito === '1') {
    return `8.${uf.padStart(2, '0')}`;
  } else if (primeiroDigito === '0') {
    return `8.${uf.padStart(2, '0')}`;
  } else if (primeiroDigito === '4') {
    return `4.${uf.padStart(2, '0')}`;
  } else if (primeiroDigito === '8') {
    return `8.${uf.padStart(2, '0')}`;
  }
  return null;
}

export function mapearTribunalPortal(
  uf?: string,
  npu?: string,
): TribunalMapping[] | null {
  let ufProcesso = uf;
  if (!ufProcesso && npu) {
    ufProcesso = extrairUfDoNPU(npu);
  }
  if (!ufProcesso) return null;
  if (npu && isSegundaInstancia(npu)) return null;
  const mapping = TRIBUNAL_MAP[ufProcesso];
  if (!mapping) return null;
  if (Array.isArray(mapping)) return mapping;
  return [mapping];
}

export function mapearTribunalPortalSimples(
  uf?: string,
  npu?: string,
): TribunalMapping | null {
  const mapeamentos = mapearTribunalPortal(uf, npu);
  if (!mapeamentos || mapeamentos.length === 0) return null;
  return mapeamentos[0];
}

export function obterPortaisDisponiveis(uf: string): string[] {
  const mapeamentos = mapearTribunalPortal(uf);
  if (!mapeamentos) return [];
  return [...new Set(mapeamentos.map((m) => m.portal))];
}

export function temMultiplosPortais(uf: string): boolean {
  const mapeamentos = mapearTribunalPortal(uf);
  if (!mapeamentos) return false;
  return mapeamentos.length > 1;
}

export function obterInformacoesTribunal(
  uf?: string,
  npu?: string,
): TribunalResult | null {
  let ufProcesso = uf;
  if (!ufProcesso && npu) {
    ufProcesso = extrairUfDoNPU(npu);
  }
  if (!ufProcesso) return null;
  const isSegunda = npu ? isSegundaInstancia(npu) : false;
  if (isSegunda) return null;
  const mapeamentos = mapearTribunalPortal(ufProcesso, npu);
  if (!mapeamentos || mapeamentos.length === 0) return null;
  const primeiroMapeamento = mapeamentos[0];
  const portaisDisponiveis = obterPortaisDisponiveis(ufProcesso);
  return {
    tribunal: primeiroMapeamento.tribunal,
    portal: primeiroMapeamento.portal,
    uf: ufProcesso,
    isSegundaInstancia: isSegunda,
    temMultiplosPortais: mapeamentos.length > 1,
    portaisDisponiveis,
  };
}
