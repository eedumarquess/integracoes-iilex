import { IilexConfiguracoesModuloAdapter } from './iilex-configuracoes-modulo.adapter';
import { IilexApiPort } from '../../../application/iilex/core/ports/iilex-api.port';
import { CachePort } from '../../../application/iilex/core/ports/cache.port';
import { ModuleConfig } from '../../../domain/iilex/types';
import { ConfigService } from '@nestjs/config';

describe('IilexConfiguracoesModuloAdapter', () => {
  let iilexApi: jest.Mocked<IilexApiPort>;
  let cache: jest.Mocked<CachePort>;
  let configService: jest.Mocked<Pick<ConfigService, 'get'>>;
  let adapter: IilexConfiguracoesModuloAdapter;

  beforeEach(() => {
    iilexApi = { get: jest.fn(), post: jest.fn(), uploadDocumento: jest.fn() };
    cache = { get: jest.fn(), set: jest.fn() };
    configService = { get: jest.fn() };
    adapter = new IilexConfiguracoesModuloAdapter(
      iilexApi,
      cache,
      configService as unknown as ConfigService,
    );
  });

  it('returns cached config and resolves found id', async () => {
    const cachedConfig: ModuleConfig = {
      modulos: {
        modulo: [
          {
            nome: 'Sub',
            campos: {
              campo: [
                {
                  campotabela: 'campo',
                  valores: { valor: [{ label: 'ABC', id: 7 }] },
                },
              ],
            },
          },
        ],
      },
    };
    cache.get.mockResolvedValue(cachedConfig);

    const result = await adapter.getValorEncontrado(1, 'Sub', 'campo', 'abc');

    expect(result).toEqual({ found: true, id: 7 });
    expect(iilexApi.get).not.toHaveBeenCalled();
  });

  it('fetches config on cache miss, caches it, and returns found id', async () => {
    const moduleConfig: ModuleConfig = {
      modulos: {
        modulo: [
          {
            nome: 'Sub',
            campos: {
              campo: [
                {
                  campotabela: 'campo',
                  valores: { valor: [{ label: 'ABC', id: 7 }] },
                },
              ],
            },
          },
        ],
      },
    };
    cache.get.mockResolvedValue(undefined);
    iilexApi.get.mockResolvedValue(moduleConfig);
    configService.get.mockReturnValue(60000);

    const result = await adapter.getValorEncontrado(1, 'Sub', 'campo', 'abc');

    expect(result).toEqual({ found: true, id: 7 });
    expect(cache.set).toHaveBeenCalledWith('conf_module1', moduleConfig, 60000);
  });

  it('returns found: false with value when no match', async () => {
    const moduleConfig: ModuleConfig = {
      modulos: {
        modulo: [
          {
            nome: 'Sub',
            campos: {
              campo: [
                {
                  campotabela: 'campo',
                  valores: { valor: [{ label: 'XYZ', id: 8 }] },
                },
              ],
            },
          },
        ],
      },
    };
    cache.get.mockResolvedValue(undefined);
    iilexApi.get.mockResolvedValue(moduleConfig);

    const result = await adapter.getValorEncontrado(
      1,
      'Sub',
      'campo',
      'no-match',
    );

    expect(result).toEqual({ found: false, value: 'no-match' });
  });

  it('uses default TTL when config does not provide iilex.configCacheTtlMs', async () => {
    cache.get.mockResolvedValue(undefined);
    iilexApi.get.mockResolvedValue({ modulos: { modulo: [] } });
    configService.get.mockReturnValue(undefined);

    await adapter.getValorEncontrado(1, 'Sub', 'campo', 'x');

    expect(cache.set).toHaveBeenCalledWith(
      'conf_module1',
      expect.anything(),
      60000,
    );
  });
});
