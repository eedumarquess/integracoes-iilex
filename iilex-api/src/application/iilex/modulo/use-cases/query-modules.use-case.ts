import type { IilexApiPort } from '../../core/ports/iilex-api.port';

export class QueryModulesUseCase {
  constructor(private readonly iilexApi: IilexApiPort) {}

  async execute(): Promise<any> {
    return this.iilexApi.get('/api/public/v1/modulos');
  }
}
