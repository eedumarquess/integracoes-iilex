import { QueryModulesUseCase } from './query-modules.use-case';
import type { IilexApiPort } from '../../core/ports/iilex-api.port';

describe('QueryModulesUseCase', () => {
  let iilexApi: jest.Mocked<IilexApiPort>;
  let useCase: QueryModulesUseCase;

  beforeEach(() => {
    iilexApi = { get: jest.fn(), post: jest.fn() } as any;
    useCase = new QueryModulesUseCase(iilexApi);
  });

  it('calls get with modulos path and returns API result', async () => {
    const modulos = [{ id: 1, nome: 'Judicial' }];
    iilexApi.get.mockResolvedValue(modulos as any);

    const result = await useCase.execute();

    expect(iilexApi.get).toHaveBeenCalledWith('/api/public/v1/modulos');
    expect(result).toEqual(modulos);
  });
});
