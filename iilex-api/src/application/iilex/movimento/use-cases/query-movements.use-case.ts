import type { IilexApiPort } from '../../core/ports/iilex-api.port';
import type { QueryMovementsParams } from '../../../../domain/iilex/types';

export class QueryMovementsUseCase {
  constructor(private readonly iilexApi: IilexApiPort) {}

  async execute(params: QueryMovementsParams = {}): Promise<any> {
    const { id, dataInicio, dataFim, cliente } = params;

    if (id) {
      return this.iilexApi.get('/api/public/v1/andamentos/tipos', { id });
    }
    if (dataInicio && dataFim && cliente) {
      return this.iilexApi.get('/api/public/v1/andamentos/tipos', {
        dataInicio,
        dataFim,
        clientes: cliente,
      });
    }
    return this.iilexApi.get('/api/public/v1/andamentos/tipos');
  }
}
