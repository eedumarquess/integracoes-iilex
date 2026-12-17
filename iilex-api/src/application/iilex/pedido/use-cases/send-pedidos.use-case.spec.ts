import { SendPedidosUseCase } from './send-pedidos.use-case';
import type { IilexApiPort } from '../../core/ports/iilex-api.port';

describe('SendPedidosUseCase', () => {
  let iilexApi: jest.Mocked<IilexApiPort>;
  let useCase: SendPedidosUseCase;

  beforeEach(() => {
    iilexApi = { get: jest.fn(), post: jest.fn() } as any;
    useCase = new SendPedidosUseCase(iilexApi);
  });

  it('calls post with path and params and returns API result', async () => {
    const params = { id: 1, campo: 'valor' };
    iilexApi.post.mockResolvedValue({ ok: true } as any);

    const result = await useCase.execute(params);

    expect(iilexApi.post).toHaveBeenCalledWith(
      '/api/public/v1/update/modulo/Pedidos',
      params,
    );
    expect(result).toEqual({ ok: true });
  });
});
