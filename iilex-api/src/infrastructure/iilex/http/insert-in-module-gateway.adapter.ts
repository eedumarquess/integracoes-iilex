import { Inject, Injectable } from '@nestjs/common';
import { extractIilexId } from '../../../domain/iilex/helpers';
import {
  InsertInModuleGateway,
  InsertInModuleResult,
} from '../../../application/iilex/insercao-modulo/ports/insert-in-module.gateway';
import { IilexApiPort } from '../../../application/iilex/core/ports/iilex-api.port';
import { IILEX_API_PORT } from '../../../application/ports/tokens';

/** Campos que a API IILEX não aceita no payload de insert/modulo; removidos no adapter. */
const KEYS_TO_REMOVE = [
  'Historico',
  'Histórico',
  'Arquivo',
  'Partes_processuais',
  'Pedidos',
  'PATH',
] as const;

function normalizePayloadForIilex(
  params: Record<string, unknown>,
): Record<string, unknown> {
  const clean = { ...params };
  for (const key of KEYS_TO_REMOVE) {
    delete clean[key];
  }
  return clean;
}

@Injectable()
export class InsertInModuleGatewayAdapter implements InsertInModuleGateway {
  constructor(
    @Inject(IILEX_API_PORT)
    private readonly iilexApi: IilexApiPort,
  ) {}

  async insertInModule(
    module: string | number,
    params: Record<string, unknown>,
  ): Promise<InsertInModuleResult> {
    const cleanParams = normalizePayloadForIilex(params);
    const path = `/api/public/v1/insert/modulo/${module}`;
    const response = await this.iilexApi.post<Record<string, unknown>>(
      path,
      undefined,
      cleanParams,
    );

    const id = extractIilexId(response);
    if (id === undefined) {
      throw new Error('ID nao encontrado na resposta da API IILEX');
    }
    return {
      ...response,
      id,
    } as InsertInModuleResult;
  }
}
