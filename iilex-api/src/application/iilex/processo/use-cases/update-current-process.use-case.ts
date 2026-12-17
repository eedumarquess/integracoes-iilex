import type { IilexApiPort } from '../../core/ports/iilex-api.port';
import { QueryModulesAndSubmodulesUseCase } from '../../modulo/use-cases/query-modules-and-submodules.use-case';

export class UpdateCurrentProcessUseCase {
  constructor(
    private readonly queryModulesAndSubmodules: QueryModulesAndSubmodulesUseCase,
    private readonly iilexApi: IilexApiPort,
  ) {}

  async execute(
    numeroProcesso: string,
    params: Record<string, any>,
  ): Promise<any> {
    const idProcesso = await this.queryModulesAndSubmodules.execute({
      module: 1,
      params: { texto1: `'${numeroProcesso}'` },
    });

    return this.iilexApi.post('/api/public/v1/update/modulo/Judicial', {
      id: idProcesso.registros.registro[0].idregistro,
      ...params,
    });
  }
}
