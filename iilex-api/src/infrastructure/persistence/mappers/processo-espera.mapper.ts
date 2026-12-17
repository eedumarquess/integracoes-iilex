import { ProcessoEspera } from '../../../domain/entities/processo-espera';
import { ProcessoEsperaEntity } from '../entities/processo-espera.entity';

export const toProcessoEspera = (
  entity: ProcessoEsperaEntity,
): ProcessoEspera => ({
  id: entity.id,
  npu: entity.npu,
  status: entity.status,
  idManagerCitacao: entity.idManagerCitacao,
  idManagerInicial: entity.idManagerInicial,
});
