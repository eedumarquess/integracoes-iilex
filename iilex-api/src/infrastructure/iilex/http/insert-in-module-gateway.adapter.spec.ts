import { InsertInModuleGatewayAdapter } from './insert-in-module-gateway.adapter';
import { IilexApiPort } from '../../../application/iilex/core/ports/iilex-api.port';

describe('InsertInModuleGatewayAdapter', () => {
  let iilexApi: jest.Mocked<IilexApiPort>;
  let adapter: InsertInModuleGatewayAdapter;

  beforeEach(() => {
    iilexApi = { get: jest.fn(), post: jest.fn(), uploadDocumento: jest.fn() };
    adapter = new InsertInModuleGatewayAdapter(
      iilexApi as unknown as IilexApiPort,
    );
  });

  it('normalizes payload before POST (removes Historico, Arquivo, etc.)', async () => {
    iilexApi.post.mockResolvedValue({ id: 1 } as any);

    await adapter.insertInModule('Judicial', {
      Historico: 'x',
      Arquivo: 'y',
      campo: 'valor',
    });

    const postBody = iilexApi.post.mock.calls[0][2];
    expect(postBody).toHaveProperty('campo', 'valor');
    expect(postBody).not.toHaveProperty('Historico');
    expect(postBody).not.toHaveProperty('Arquivo');
  });

  it('calls POST with correct path and returns result with id', async () => {
    iilexApi.post.mockResolvedValue({ id: 123, ok: true } as any);

    const result = await adapter.insertInModule(1, { campo: 'valor' });

    expect(iilexApi.post).toHaveBeenCalledWith(
      '/api/public/v1/insert/modulo/1',
      undefined,
      { campo: 'valor' },
    );
    expect(result).toMatchObject({ id: 123, ok: true });
  });

  it('extracts id from nested response and throws when missing', async () => {
    iilexApi.post.mockResolvedValue({} as any);

    await expect(adapter.insertInModule(1, {})).rejects.toThrow(
      'ID nao encontrado na resposta da API IILEX',
    );
  });
});
