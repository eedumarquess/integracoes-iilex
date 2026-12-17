import type { TribunalInfo } from '../../../domain/citacao/tribunal-info';

/**
 * Port para obter informações do tribunal a partir do NPU.
 */
export interface TribunalResolverPort {
  resolveByNpu(npu: string): TribunalInfo | null;
}
