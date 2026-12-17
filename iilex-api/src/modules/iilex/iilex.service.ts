import { Inject, Injectable } from '@nestjs/common';
import { DatabaseLoggerService } from '../../infrastructure/logging/databaseLogger.service';
import { InsertInModuleUseCase } from '../../application/iilex/insercao-modulo/use-cases/insert-in-module.use-case';
import { SendHistoricoUseCase } from '../../application/iilex/historico/use-cases/send-historico.use-case';
import { GetInfoByConfigurationUseCase } from '../../application/iilex/modulo/use-cases/get-info-by-configuration.use-case';
import type {
  SendDocumentInput,
  SendDocumentParams,
} from '../../application/iilex/documento/dto/send-document-input.dto';
import { SendDocumentUseCase } from '../../application/iilex/documento/use-cases/send-document.use-case';
import { ProcessoErroPort } from '../../application/iilex/core/ports/processo-erro.port';
import { reportErroDocumento } from '../../application/iilex/core/services/report-erro-documento';
import { PROCESSO_ERRO_PORT } from '../../application/ports/tokens';
import { QueryModulesUseCase } from '../../application/iilex/modulo/use-cases/query-modules.use-case';
import { QueryFieldsAndSettingsUseCase } from '../../application/iilex/modulo/use-cases/query-fields-and-settings.use-case';
import { QueryModulesAndSubmodulesUseCase } from '../../application/iilex/modulo/use-cases/query-modules-and-submodules.use-case';
import { QueryModulesAndSubmodulesForV2UseCase } from '../../application/iilex/modulo/use-cases/query-modules-and-submodules-for-v2.use-case';
import { QueryMovementsUseCase } from '../../application/iilex/movimento/use-cases/query-movements.use-case';
import { QueryPublicationsUseCase } from '../../application/iilex/publicacao/use-cases/query-publications.use-case';
import { ReadPublicationUseCase } from '../../application/iilex/publicacao/use-cases/read-publication.use-case';
import { VincularPedidoComProcessoUseCase } from '../../application/iilex/pedido/use-cases/vincular-pedido-com-processo.use-case';
import { SendPedidosUseCase } from '../../application/iilex/pedido/use-cases/send-pedidos.use-case';
import { SendPartesProcessuaisUseCase } from '../../application/iilex/partes-processuais/use-cases/send-partes-processuais.use-case';
import { UpdateCurrentProcessUseCase } from '../../application/iilex/processo/use-cases/update-current-process.use-case';
import { VerificarExistenciaProcessoUseCase } from '../../application/iilex/processo/use-cases/verificar-existencia-processo.use-case';

@Injectable()
export class IilexService {
  constructor(
    private readonly logger: DatabaseLoggerService,
    private readonly insertInModuleUseCase: InsertInModuleUseCase,
    private readonly sendHistoricoUseCase: SendHistoricoUseCase,
    private readonly getInfoByConfigurationUseCase: GetInfoByConfigurationUseCase,
    private readonly sendDocumentUseCase: SendDocumentUseCase,
    @Inject(PROCESSO_ERRO_PORT)
    private readonly processoErro: ProcessoErroPort,
    private readonly queryModulesUseCase: QueryModulesUseCase,
    private readonly queryFieldsAndSettingsUseCase: QueryFieldsAndSettingsUseCase,
    private readonly queryModulesAndSubmodulesUseCase: QueryModulesAndSubmodulesUseCase,
    private readonly queryModulesAndSubmodulesForV2UseCase: QueryModulesAndSubmodulesForV2UseCase,
    private readonly queryMovementsUseCase: QueryMovementsUseCase,
    private readonly queryPublicationsUseCase: QueryPublicationsUseCase,
    private readonly readPublicationUseCase: ReadPublicationUseCase,
    private readonly vincularPedidoComProcessoUseCase: VincularPedidoComProcessoUseCase,
    private readonly sendPedidosUseCase: SendPedidosUseCase,
    private readonly sendPartesProcessuaisUseCase: SendPartesProcessuaisUseCase,
    private readonly updateCurrentProcessUseCase: UpdateCurrentProcessUseCase,
    private readonly verificarExistenciaProcessoUseCase: VerificarExistenciaProcessoUseCase,
  ) {
    this.logger.setContext('IilexService');
  }

  async queryModules(): Promise<any> {
    return this.queryModulesUseCase.execute();
  }

  async queryFieldsAndSettings(idModulo: number): Promise<any> {
    return this.queryFieldsAndSettingsUseCase.execute(idModulo);
  }

  async queryModulesAndSubmodules({
    module,
    params,
  }: {
    module: number;
    params: Record<string, any>;
  }): Promise<any> {
    return this.queryModulesAndSubmodulesUseCase.execute({ module, params });
  }

  async queryModulesAndSubmodulesForV2({
    module,
    params,
  }: {
    module: number;
    params: Record<string, any>;
  }): Promise<any> {
    return this.queryModulesAndSubmodulesForV2UseCase.execute({
      module,
      params,
    });
  }

  async queryMovements(
    params: {
      id?: number;
      dataInicio?: Date;
      dataFim?: Date;
      cliente?: number;
    } = {},
  ): Promise<any> {
    return this.queryMovementsUseCase.execute(params);
  }

  async queryPublications(justiçaSigla: string, texto6: string): Promise<any> {
    return this.queryPublicationsUseCase.execute(justiçaSigla, texto6);
  }

  async insertInModule({
    module,
    params,
    idDocumento,
  }: {
    module: string | number;
    params: Record<string, unknown>;
    idDocumento?: string;
  }): Promise<any> {
    try {
      return await this.insertInModuleUseCase.execute({ module, params });
    } catch (error) {
      if (idDocumento) {
        try {
          await this.processoErro.marcarErroIilex(idDocumento);
          this.logger.log(
            `Documento ${idDocumento} enviado para fila de erros IILEX`,
            'IilexService',
            [
              {
                operation: 'insertInModule_error_queue',
                idDocumento,
              },
            ],
          );
        } catch (dbError: unknown) {
          const message =
            dbError instanceof Error ? dbError.message : String(dbError);
          const stack = dbError instanceof Error ? dbError.stack : undefined;
          this.logger.error(
            `Erro ao enviar documento para fila de erros: ${message}`,
            stack,
            'IilexService',
            [{ operation: 'insertInModule_error_queue_failed', idDocumento }],
          );
        }
      }
      throw error;
    }
  }

  async readPublications(idPublicação: number): Promise<any> {
    return this.readPublicationUseCase.execute(idPublicação);
  }

  async sendHistorico(
    params: Record<string, any>,
    filePath: string,
    idDocumento?: string,
  ): Promise<any> {
    return this.sendHistoricoUseCase.execute(params, filePath, idDocumento);
  }

  async sendDocument(
    params: Record<string, any>,
    filePath: string,
    idDocumento?: string,
  ): Promise<any> {
    const input: SendDocumentInput = {
      filePath,
      params: params as SendDocumentParams,
      idDocumento,
    };
    try {
      return await this.sendDocumentUseCase.execute(input);
    } catch (error) {
      if (input.idDocumento) {
        await reportErroDocumento(
          input.idDocumento,
          'erro ao enviar documento',
          { idprocesso: input.params.idprocesso, filePath },
          this.processoErro,
          this.logger as any,
        );
      }
      throw error;
    }
  }

  async sendPartesProcessuais(
    params: Record<string, any>,
    idDocumento?: string,
  ): Promise<any> {
    return this.sendPartesProcessuaisUseCase.execute(params, idDocumento);
  }

  async updateCurrentProcess(
    numeroProcesso: string,
    params: Record<string, any>,
  ): Promise<any> {
    return this.updateCurrentProcessUseCase.execute(numeroProcesso, params);
  }

  async vincularPedidoComProcesso(params: Record<string, any>): Promise<any> {
    return this.vincularPedidoComProcessoUseCase.execute(params);
  }

  async sendPedidos(params: Record<string, any>): Promise<any> {
    return this.sendPedidosUseCase.execute(params);
  }

  async verificarExistenciaProcesso(numeroProcesso: string): Promise<boolean> {
    return this.verificarExistenciaProcessoUseCase.execute(numeroProcesso);
  }

  /**
   * Obtém informação por configuração (centralizado para uso em múltiplos serviços)
   */
  async getInfoByConfiguration(
    idModulo: number,
    nomeSubmodulo: string,
    campoTabela: string,
    requestString: string,
  ) {
    return this.getInfoByConfigurationUseCase.execute(
      idModulo,
      nomeSubmodulo,
      campoTabela,
      requestString,
    );
  }
}
