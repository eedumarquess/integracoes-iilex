import { QueryPublicationsUseCase } from './query-publications.use-case';
import type { IilexApiPort } from '../../core/ports/iilex-api.port';

describe('QueryPublicationsUseCase', () => {
  let iilexApi: jest.Mocked<IilexApiPort>;
  let useCase: QueryPublicationsUseCase;

  beforeEach(() => {
    iilexApi = { get: jest.fn(), post: jest.fn() } as any;
    useCase = new QueryPublicationsUseCase(iilexApi);
  });

  it('calls get with expected query path and returns API result', async () => {
    const justiçaSigla = 'TJSP';
    const texto6 = '12345';
    iilexApi.get.mockResolvedValue({ publicacoes: [] } as any);

    const result = await useCase.execute(justiçaSigla, texto6);

    expect(iilexApi.get).toHaveBeenCalledWith(
      `/api/public/v1/publicacoes?Justiça='${justiçaSigla}&texto6=${texto6}`,
    );
    expect(result).toEqual({ publicacoes: [] });
  });
});
