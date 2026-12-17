import type { IilexApiPort } from '../../core/ports/iilex-api.port';
import type { ProcessoErroPort } from '../../core/ports/processo-erro.port';
import type { LoggerPort } from '../../core/ports/logger.port';
import { reportErroDocumento } from '../../core/services/report-erro-documento';

const CONTEXT = 'SendPartesProcessuaisUseCase';

export class SendPartesProcessuaisUseCase {
  constructor(
    private readonly iilexApi: IilexApiPort,
    private readonly processoErro: ProcessoErroPort,
    private readonly logger: LoggerPort,
  ) {}

  async execute(
    params: Record<string, any>,
    idDocumento?: string,
  ): Promise<void> {
    const { idprocesso, partes } = params;

    if (!Array.isArray(partes) || partes.length === 0) return;

    try {
      for (const parte of partes) {
        const { Nome, Forma_de_Participação } = parte;
        const additionalParams = {
          idprocesso: String(idprocesso),
          Nome: String(Nome),
          Forma_de_Participação: String(Forma_de_Participação),
        };

        await this.iilexApi.post(
          '/api/public/v1/insert/modulo/Judicial/submodulo/processofornecedores',
          additionalParams,
        );
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      const stack = error instanceof Error ? error.stack : undefined;

      this.logger.error(
        `Erro ao enviar partes processuais: ${message}`,
        stack,
        CONTEXT,
        [
          {
            operation: 'sendPartesProcessuais',
            idprocesso,
            idDocumento,
            errorMessage: message,
          },
        ],
      );

      if (idDocumento) {
        await reportErroDocumento(
          idDocumento,
          'erro ao enviar partes processuais',
          { idprocesso, idDocumento },
          this.processoErro,
          this.logger,
        );
      }

      throw error;
    }
  }
}
