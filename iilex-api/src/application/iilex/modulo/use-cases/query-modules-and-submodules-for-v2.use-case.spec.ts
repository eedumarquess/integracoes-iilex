import { QueryModulesAndSubmodulesForV2UseCase } from './query-modules-and-submodules-for-v2.use-case';
import type { IilexApiPort } from '../../core/ports/iilex-api.port';
import type { LoggerPort } from '../../core/ports/logger.port';

describe('QueryModulesAndSubmodulesForV2UseCase', () => {
  let iilexApi: jest.Mocked<IilexApiPort>;
  let logger: jest.Mocked<LoggerPort>;
  let useCase: QueryModulesAndSubmodulesForV2UseCase;

  beforeEach(() => {
    iilexApi = { get: jest.fn(), post: jest.fn() } as any;
    logger = { verbose: jest.fn() } as any;
    useCase = new QueryModulesAndSubmodulesForV2UseCase(iilexApi, logger);
  });

  it('calls get with v2 path, idmodulo and params and returns API result', async () => {
    const input = { module: 1, params: { texto1: "'12345'" } };
    iilexApi.get.mockResolvedValue({ registros: {} } as any);

    const result = await useCase.execute(input);

    expect(iilexApi.get).toHaveBeenCalledWith('/api/public/v2/dados', {
      idmodulo: 1,
      texto1: "'12345'",
    });
    expect(result).toEqual({ registros: {} });
  });

  it('calls logger.verbose when logger is injected', async () => {
    const input = { module: 2, params: {} };
    iilexApi.get.mockResolvedValue({} as any);

    await useCase.execute(input);

    expect(logger.verbose).toHaveBeenCalledWith(
      'Consultando módulos e submódulos (V2)',
      'QueryModulesAndSubmodulesForV2UseCase',
      expect.any(Array),
    );
  });
});
