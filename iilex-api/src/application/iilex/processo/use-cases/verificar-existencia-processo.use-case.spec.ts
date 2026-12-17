import { VerificarExistenciaProcessoUseCase } from './verificar-existencia-processo.use-case';
import { QueryModulesAndSubmodulesUseCase } from '../../modulo/use-cases/query-modules-and-submodules.use-case';

describe('VerificarExistenciaProcessoUseCase', () => {
  let queryModulesAndSubmodules: jest.Mocked<QueryModulesAndSubmodulesUseCase>;
  let useCase: VerificarExistenciaProcessoUseCase;

  beforeEach(() => {
    queryModulesAndSubmodules = { execute: jest.fn() } as any;
    useCase = new VerificarExistenciaProcessoUseCase(queryModulesAndSubmodules);
  });

  it('returns true when registros has at least one registro', async () => {
    queryModulesAndSubmodules.execute.mockResolvedValue({
      registros: { registro: [{ idregistro: 1 }] },
    } as any);

    const result = await useCase.execute('12345');

    expect(queryModulesAndSubmodules.execute).toHaveBeenCalledWith({
      module: 1,
      params: { texto1: "'12345'" },
    });
    expect(result).toBe(true);
  });

  it('returns false when registros is empty', async () => {
    queryModulesAndSubmodules.execute.mockResolvedValue({
      registros: { registro: [] },
    } as any);

    const result = await useCase.execute('99999');

    expect(result).toBe(false);
  });

  it('returns false when registros.registro is undefined', async () => {
    queryModulesAndSubmodules.execute.mockResolvedValue({
      registros: {},
    } as any);

    const result = await useCase.execute('x');

    expect(result).toBe(false);
  });

  it('returns false when response is undefined', async () => {
    queryModulesAndSubmodules.execute.mockResolvedValue(undefined as any);

    const result = await useCase.execute('y');

    expect(result).toBe(false);
  });
});
