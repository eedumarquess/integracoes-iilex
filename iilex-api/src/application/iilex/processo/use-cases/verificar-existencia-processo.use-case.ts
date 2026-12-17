import { QueryModulesAndSubmodulesUseCase } from '../../modulo/use-cases/query-modules-and-submodules.use-case';

export class VerificarExistenciaProcessoUseCase {
  constructor(
    private readonly queryModulesAndSubmodules: QueryModulesAndSubmodulesUseCase,
  ) {}

  async execute(numeroProcesso: string): Promise<boolean> {
    const responseProcura = await this.queryModulesAndSubmodules.execute({
      module: 1,
      params: { texto1: `'${numeroProcesso}'` },
    });
    const registros = responseProcura?.registros?.registro ?? [];
    return registros.length > 0;
  }
}
