import type { IilexApiPort } from '../../core/ports/iilex-api.port';
import type { LoggerPort } from '../../core/ports/logger.port';

const CONTEXT = 'QueryModulesAndSubmodulesUseCase';

export interface QueryModulesAndSubmodulesInput {
  module: number;
  params: Record<string, any>;
}

export class QueryModulesAndSubmodulesUseCase {
  constructor(
    private readonly iilexApi: IilexApiPort,
    private readonly logger?: LoggerPort,
  ) {}

  async execute(input: QueryModulesAndSubmodulesInput): Promise<any> {
    const { module, params } = input;
    const npu = params.npu || params.N_PROCESSO || null;
    const idprocesso = params.idprocesso || null;

    this.logger?.verbose?.(
      `Consultando módulo ${module}${params.submodulo ? `, submódulo ${params.submodulo}` : ''}`,
      CONTEXT,
      [
        {
          operation: 'queryModulesAndSubmodules',
          module,
          submodulo: params.submodulo || null,
          npu,
          idprocesso,
        },
      ],
    );

    return this.iilexApi.get('/api/public/v1/dados', {
      idmodulo: module,
      ...params,
    });
  }
}
