import { toProcessoEspera } from './processo-espera.mapper';
import { ProcessoEsperaEntity } from '../entities/processo-espera.entity';
import { ProcessoEspera } from '../../../domain/entities/processo-espera';

describe('processo-espera.mapper', () => {
  describe('toProcessoEspera', () => {
    it('deve mapear entity para entidade de domínio com todos os campos', () => {
      const entity: ProcessoEsperaEntity = {
        id: 1,
        npu: '0001234-56.2024.8.26.0100',
        status: 'Não Capturado',
        idManagerCitacao: 'manager-citacao-1',
        idManagerInicial: 'manager-inicial-1',
      };

      const result = toProcessoEspera(entity);

      const expected: ProcessoEspera = {
        id: 1,
        npu: '0001234-56.2024.8.26.0100',
        status: 'Não Capturado',
        idManagerCitacao: 'manager-citacao-1',
        idManagerInicial: 'manager-inicial-1',
      };
      expect(result).toEqual(expected);
    });

    it('deve mapear entity com idManagerCitacao e idManagerInicial null', () => {
      const entity: ProcessoEsperaEntity = {
        id: 2,
        npu: '0005678-90.2024.8.26.0100',
        status: 'Em captura',
        idManagerCitacao: null,
        idManagerInicial: null,
      };

      const result = toProcessoEspera(entity);

      expect(result).toEqual({
        id: 2,
        npu: '0005678-90.2024.8.26.0100',
        status: 'Em captura',
        idManagerCitacao: null,
        idManagerInicial: null,
      });
    });

    it('deve preservar valores exatamente como na entity', () => {
      const entity: ProcessoEsperaEntity = {
        id: 99,
        npu: 'npu-qualquer',
        status: 'status-qualquer',
        idManagerCitacao: 'id-cit',
        idManagerInicial: 'id-ini',
      };

      const result = toProcessoEspera(entity);

      expect(result.id).toBe(entity.id);
      expect(result.npu).toBe(entity.npu);
      expect(result.status).toBe(entity.status);
      expect(result.idManagerCitacao).toBe(entity.idManagerCitacao);
      expect(result.idManagerInicial).toBe(entity.idManagerInicial);
    });
  });
});
