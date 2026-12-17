import { QueryFieldsAndSettingsUseCase } from './query-fields-and-settings.use-case';
import type { IilexApiPort } from '../../core/ports/iilex-api.port';

describe('QueryFieldsAndSettingsUseCase', () => {
  let iilexApi: jest.Mocked<IilexApiPort>;
  let useCase: QueryFieldsAndSettingsUseCase;

  beforeEach(() => {
    iilexApi = { get: jest.fn(), post: jest.fn() } as any;
    useCase = new QueryFieldsAndSettingsUseCase(iilexApi);
  });

  it('calls get with configuracoes path and idmodulo and returns API result', async () => {
    const idModulo = 3;
    const config = { campos: [] };
    iilexApi.get.mockResolvedValue(config as any);

    const result = await useCase.execute(idModulo);

    expect(iilexApi.get).toHaveBeenCalledWith('/api/public/v1/configuracoes', {
      idmodulo: idModulo,
    });
    expect(result).toEqual(config);
  });
});
