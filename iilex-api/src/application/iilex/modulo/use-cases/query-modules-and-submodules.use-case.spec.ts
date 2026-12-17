import { QueryModulesAndSubmodulesUseCase } from './query-modules-and-submodules.use-case';
import type { IilexApiPort } from '../../core/ports/iilex-api.port';
import type { LoggerPort } from '../../core/ports/logger.port';

describe('QueryModulesAndSubmodulesUseCase', () => {
  let iilexApi: jest.Mocked<IilexApiPort>;
  let logger: jest.Mocked<LoggerPort>;
  let useCase: QueryModulesAndSubmodulesUseCase;

  beforeEach(() => {
    iilexApi = { get: jest.fn(), post: jest.fn() } as any;
    logger = { verbose: jest.fn() } as any;
    useCase = new QueryModulesAndSubmodulesUseCase(iilexApi, logger);
  });

  it('calls get with idmodulo and params and returns API result', async () => {
    const input = { module: 1, params: { texto1: "'12345'" } };
    iilexApi.get.mockResolvedValue({ registros: {} } as any);

    const result = await useCase.execute(input);

    expect(iilexApi.get).toHaveBeenCalledWith('/api/public/v1/dados', {
      idmodulo: 1,
      texto1: "'12345'",
    });
    expect(result).toEqual({ registros: {} });
  });

  it('calls logger.verbose when logger is injected', async () => {
    const input = { module: 2, params: { submodulo: 5 } };
    iilexApi.get.mockResolvedValue({} as any);

    await useCase.execute(input);

    expect(logger.verbose).toHaveBeenCalledWith(
      'Consultando módulo 2, submódulo 5',
      'QueryModulesAndSubmodulesUseCase',
      expect.any(Array),
    );
  });
});
