import type { IilexApiPort } from '../../core/ports/iilex-api.port';

export class QueryFieldsAndSettingsUseCase {
  constructor(private readonly iilexApi: IilexApiPort) {}

  async execute(idModulo: number): Promise<any> {
    return this.iilexApi.get('/api/public/v1/configuracoes', {
      idmodulo: idModulo,
    });
  }
}
