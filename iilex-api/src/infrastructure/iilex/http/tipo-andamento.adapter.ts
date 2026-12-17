import { Inject, Injectable } from '@nestjs/common';
import { IilexApiPort } from '../../../application/iilex/core/ports/iilex-api.port';
import { CachePort } from '../../../application/iilex/core/ports/cache.port';
import { TipoAndamentoPort } from '../../../application/iilex/historico/ports/tipo-andamento.port';
import { CACHE_PORT, IILEX_API_PORT } from '../../../application/ports/tokens';

const TIPOS_ANDAMENTO_CACHE_KEY = 'iilex:tipos-andamento';
const TIPOS_ANDAMENTO_TTL_MS = 5 * 60 * 1000; // 5 minutos

function normalizeDescricao(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

interface TipoAndamentoItem {
  id: string;
  descricao: string;
}

interface TiposResponse {
  tipoAndamento?: TipoAndamentoItem[];
}

@Injectable()
export class TipoAndamentoAdapter implements TipoAndamentoPort {
  constructor(
    @Inject(IILEX_API_PORT)
    private readonly iilexApi: IilexApiPort,
    @Inject(CACHE_PORT)
    private readonly cache: CachePort,
  ) {}

  async findIdByDescricao(descricao: string): Promise<string | null> {
    const tipos = await this.getTiposAndamento();
    const descricaoNorm = normalizeDescricao(descricao);
    const matching = tipos?.tipoAndamento?.find(
      (item: TipoAndamentoItem) =>
        normalizeDescricao(item.descricao ?? '') === descricaoNorm,
    );
    return matching ? matching.id : null;
  }

  private async getTiposAndamento(): Promise<TiposResponse> {
    const cached = await this.cache.get<TiposResponse>(
      TIPOS_ANDAMENTO_CACHE_KEY,
    );
    if (cached) {
      return cached;
    }
    const response = await this.iilexApi.get<TiposResponse>(
      '/api/public/v1/andamentos/tipos',
    );
    await this.cache.set(
      TIPOS_ANDAMENTO_CACHE_KEY,
      response,
      TIPOS_ANDAMENTO_TTL_MS,
    );
    return response;
  }
}
