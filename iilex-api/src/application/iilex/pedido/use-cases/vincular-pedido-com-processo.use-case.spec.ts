import { VincularPedidoComProcessoUseCase } from './vincular-pedido-com-processo.use-case';
import type { IilexApiPort } from '../../core/ports/iilex-api.port';

describe('VincularPedidoComProcessoUseCase', () => {
  let iilexApi: jest.Mocked<IilexApiPort>;
  let useCase: VincularPedidoComProcessoUseCase;

  beforeEach(() => {
    iilexApi = { get: jest.fn(), post: jest.fn() } as any;
    useCase = new VincularPedidoComProcessoUseCase(iilexApi);
  });

  it('calls post with path and params and returns API result', async () => {
    const params = { idPedido: 10, idProcesso: 20 };
    iilexApi.post.mockResolvedValue({ vinculado: true } as any);

    const result = await useCase.execute(params);

    expect(iilexApi.post).toHaveBeenCalledWith(
      '/api/public/v1/processos/vinculado',
      params,
    );
    expect(result).toEqual({ vinculado: true });
  });
});
