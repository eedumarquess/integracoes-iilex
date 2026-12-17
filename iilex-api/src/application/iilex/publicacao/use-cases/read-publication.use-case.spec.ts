import { ReadPublicationUseCase } from './read-publication.use-case';
import type { IilexApiPort } from '../../core/ports/iilex-api.port';

describe('ReadPublicationUseCase', () => {
  let iilexApi: jest.Mocked<IilexApiPort>;
  let useCase: ReadPublicationUseCase;

  beforeEach(() => {
    iilexApi = { get: jest.fn(), post: jest.fn() } as any;
    useCase = new ReadPublicationUseCase(iilexApi);
  });

  it('calls post with URL containing id and returns API result', async () => {
    const idPublicação = 42;
    iilexApi.post.mockResolvedValue({ lido: true } as any);

    const result = await useCase.execute(idPublicação);

    expect(iilexApi.post).toHaveBeenCalledWith(
      `/api/public/v1/publicacoes/ler/${idPublicação}`,
    );
    expect(result).toEqual({ lido: true });
  });
});
