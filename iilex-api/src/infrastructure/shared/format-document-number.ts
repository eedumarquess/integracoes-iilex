import { removerPontuacaoNumerica } from '../../domain/shared/document-normalizer';

export function formatarNPU(npu: string) {
  if (!npu) {
    return;
  }

  const npuFormatoCorreto = /^\d{7}-\d{2}\.\d{4}\.\d{1}\.\d{2}\.\d{4}$/;

  if (npuFormatoCorreto.test(npu)) {
    return npu;
  }

  return npu
    .replace(/\D/g, '')
    .replace(/(\d{7})(\d{2})(\d{4})(\d{1})(\d{2})(\d{4})/, '$1-$2.$3.$4.$5.$6');
}

export async function formatarCPF(cpf: string) {
  if (!cpf) {
    return;
  }

  return cpf
    .replace(/\D/g, '')
    .replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

export async function formatarCNPJ(cnpj: string) {
  if (!cnpj) {
    return;
  }

  return cnpj
    .replace(/\D/g, '')
    .replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
}

export { removerPontuacaoNumerica };

export function isValidNPU(input: string): boolean {
  const npuRegex = /^\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4}$/;

  return npuRegex.test(input);
}
