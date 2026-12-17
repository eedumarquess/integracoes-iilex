import { QueryMovementsUseCase } from './query-movements.use-case';
import type { IilexApiPort } from '../../core/ports/iilex-api.port';

describe('QueryMovementsUseCase', () => {
  let iilexApi: jest.Mocked<IilexApiPort>;
  let useCase: QueryMovementsUseCase;

  beforeEach(() => {
    iilexApi = { get: jest.fn(), post: jest.fn() } as any;
    useCase = new QueryMovementsUseCase(iilexApi);
  });

  it('calls get with id when params has id', async () => {
    iilexApi.get.mockResolvedValue({ tipos: [] } as any);

    const result = await useCase.execute({ id: 5 });

    expect(iilexApi.get).toHaveBeenCalledWith(
      '/api/public/v1/andamentos/tipos',
      { id: 5 },
    );
    expect(result).toEqual({ tipos: [] });
  });

  it('calls get with dataInicio, dataFim and clientes when params has all three', async () => {
    const dataInicio = new Date('2024-01-01');
    const dataFim = new Date('2024-12-31');
    const cliente = 10;
    iilexApi.get.mockResolvedValue({ tipos: [] } as any);

    const result = await useCase.execute({ dataInicio, dataFim, cliente });

    expect(iilexApi.get).toHaveBeenCalledWith(
      '/api/public/v1/andamentos/tipos',
      {
        dataInicio,
        dataFim,
        clientes: cliente,
      },
    );
    expect(result).toEqual({ tipos: [] });
  });

  it('calls get without query when params is empty or missing required fields', async () => {
    iilexApi.get.mockResolvedValue({ tipos: [] } as any);

    const result = await useCase.execute({});

    expect(iilexApi.get).toHaveBeenCalledWith(
      '/api/public/v1/andamentos/tipos',
    );
    expect(result).toEqual({ tipos: [] });
  });
});
