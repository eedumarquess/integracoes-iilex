import { UpdateCurrentProcessUseCase } from './update-current-process.use-case';
import { QueryModulesAndSubmodulesUseCase } from '../../modulo/use-cases/query-modules-and-submodules.use-case';
import type { IilexApiPort } from '../../core/ports/iilex-api.port';

describe('UpdateCurrentProcessUseCase', () => {
  let queryModulesAndSubmodules: jest.Mocked<QueryModulesAndSubmodulesUseCase>;
  let iilexApi: jest.Mocked<IilexApiPort>;
  let useCase: UpdateCurrentProcessUseCase;

  beforeEach(() => {
    queryModulesAndSubmodules = { execute: jest.fn() } as any;
    iilexApi = { get: jest.fn(), post: jest.fn() } as any;
    useCase = new UpdateCurrentProcessUseCase(
      queryModulesAndSubmodules,
      iilexApi,
    );
  });

  it('queries module 1 by numeroProcesso then posts update to Judicial', async () => {
    const numeroProcesso = '12345';
    const params = { campo: 'valor' };
    queryModulesAndSubmodules.execute.mockResolvedValue({
      registros: { registro: [{ idregistro: 999 }] },
    } as any);
    iilexApi.post.mockResolvedValue({ ok: true } as any);

    await useCase.execute(numeroProcesso, params);

    expect(queryModulesAndSubmodules.execute).toHaveBeenCalledWith({
      module: 1,
      params: { texto1: "'12345'" },
    });
    expect(iilexApi.post).toHaveBeenCalledWith(
      '/api/public/v1/update/modulo/Judicial',
      {
        id: 999,
        campo: 'valor',
      },
    );
  });

  it('returns result from post', async () => {
    queryModulesAndSubmodules.execute.mockResolvedValue({
      registros: { registro: [{ idregistro: 1 }] },
    } as any);
    iilexApi.post.mockResolvedValue({ id: 1, updated: true } as any);

    const result = await useCase.execute('123', {});

    expect(result).toEqual({ id: 1, updated: true });
  });
});
