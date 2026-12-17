import type {
  InsertInModuleGateway,
  InsertInModuleResult,
} from '../ports/insert-in-module.gateway';
import type { LoggerPort } from '../../core/ports/logger.port';
import { InsertInModuleFailedError } from '../errors/insert-in-module-failed.error';

const CONTEXT = 'InsertInModuleUseCase';

export interface InsertInModuleInput {
  module: string | number;
  params: Record<string, unknown>;
}

export class InsertInModuleUseCase {
  constructor(
    private readonly gateway: InsertInModuleGateway,
    private readonly logger?: LoggerPort,
  ) {}

  async execute(input: InsertInModuleInput): Promise<InsertInModuleResult> {
    const { module, params } = input;
    const moduleName = typeof module === 'string' ? module : `Modulo ${module}`;

    this.logger?.debug?.(`Inserindo no ${moduleName}`, CONTEXT, [
      { operation: 'insertInModule', module, moduleName },
    ]);

    try {
      const result = await this.gateway.insertInModule(module, params);

      this.logger?.log?.('Registro inserido no modulo com sucesso', CONTEXT, [
        { operation: 'insertInModule', module, id: result.id },
      ]);

      return result;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger?.error?.(
        `Erro ao inserir no modulo ${module}: ${message}`,
        error instanceof Error ? error.stack : undefined,
        CONTEXT,
        [{ operation: 'insertInModule', module }],
      );
      throw new InsertInModuleFailedError(
        module,
        `Falha ao inserir no modulo ${module}: ${message}`,
        error,
      );
    }
  }
}
