import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IilexApiPort } from '../../../application/iilex/core/ports/iilex-api.port';
import {
  ConfiguracoesModuloPort,
  GetInfoByConfigurationResult,
} from '../../../application/iilex/modulo/ports/configuracoes-modulo.port';
import { CachePort } from '../../../application/iilex/core/ports/cache.port';
import { ModuleConfig } from '../../../domain/iilex/types';
import {
  findCampoEncontrado,
  findSubModule,
  findValorEncontrado,
} from '../../../domain/iilex/helpers';
import { CACHE_PORT, IILEX_API_PORT } from '../../../application/ports/tokens';

/** TTL do cache de configuração (ms). Pode vir de ConfigService no futuro. */
const DEFAULT_CONFIG_CACHE_TTL_MS = 60000;

@Injectable()
export class IilexConfiguracoesModuloAdapter
  implements ConfiguracoesModuloPort
{
  constructor(
    @Inject(IILEX_API_PORT)
    private readonly iilexApi: IilexApiPort,
    @Inject(CACHE_PORT)
    private readonly cache: CachePort,
    private readonly configService: ConfigService,
  ) {}

  async getValorEncontrado(
    idModulo: number,
    nomeSubmodulo: string,
    campoTabela: string,
    requestString: string,
  ): Promise<GetInfoByConfigurationResult> {
    const cacheKey = `conf_module${idModulo}`;
    const ttlMs =
      this.configService.get<number>('iilex.configCacheTtlMs') ??
      DEFAULT_CONFIG_CACHE_TTL_MS;

    let moduleConfig: ModuleConfig | undefined =
      await this.cache.get<ModuleConfig>(cacheKey);

    if (!moduleConfig) {
      moduleConfig = await this.iilexApi.get<ModuleConfig>(
        '/api/public/v1/configuracoes',
        {
          idmodulo: idModulo,
        },
      );
      await this.cache.set(cacheKey, moduleConfig, ttlMs);
    }

    const subModulo = findSubModule(moduleConfig, nomeSubmodulo);
    const campoEncontrado = findCampoEncontrado(subModulo, campoTabela);
    const valorEncontrado = findValorEncontrado(campoEncontrado, requestString);

    if (valorEncontrado) {
      return { found: true, id: valorEncontrado.id };
    }
    return { found: false, value: requestString };
  }
}
