import type { IilexApiPort } from '../../core/ports/iilex-api.port';
import type { LoggerPort } from '../../core/ports/logger.port';

const CONTEXT = 'QueryModulesAndSubmodulesForV2UseCase';

export interface QueryModulesAndSubmodulesForV2Input {
  module: number;
  params: Record<string, any>;
}

export class QueryModulesAndSubmodulesForV2UseCase {
  constructor(
    private readonly iilexApi: IilexApiPort,
    private readonly logger?: LoggerPort,
  ) {}

  async execute(input: QueryModulesAndSubmodulesForV2Input): Promise<any> {
    const { module, params } = input;

    this.logger?.verbose?.('Consultando módulos e submódulos (V2)', CONTEXT, [
      { operation: 'queryModulesAndSubmodulesForV2', module, params },
    ]);

    return this.iilexApi.get('/api/public/v2/dados', {
      idmodulo: module,
      ...params,
    });
  }
}
