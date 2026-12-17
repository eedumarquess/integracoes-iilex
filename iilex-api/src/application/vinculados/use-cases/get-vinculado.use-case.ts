import { Inject, Injectable } from '@nestjs/common';
import type { GetVinculadoInput } from '../dto/get-vinculado.input';
import type {
  GetVinculadoOutput,
  TribunalInfoOutput,
} from '../dto/get-vinculado.output';
import type {
  IilexProcessoPort,
  QueryProcessoResult,
} from '../ports/iilex-processo.port';
import type { TribunalInfoPort } from '../ports/tribunal-info.port';
import type { ProcessoVinculadoStatusPort } from '../ports/processo-vinculado-status.port';
import type { CaptureProcessPort } from '../ports/capture-process.port';
import type { LoggerPort } from '../../iilex/core/ports/logger.port';
import {
  IILEX_PROCESSO_PORT,
  TRIBUNAL_INFO_PORT,
  PROCESSO_VINCULADO_STATUS_PORT,
  CAPTURE_PROCESS_PORT,
  LOGGER_PORT,
} from '../../ports/tokens';
import { VinculadoValidationError } from '../errors/validation.error';
import { IntegrationIilexError } from '../errors/integration-iilex.error';
import { TribunalNotContemplatedError } from '../errors/tribunal-not-contemplated.error';
import type { VinculadoDocumentInput } from '../dto/get-vinculado.input';

const CONTEXT = 'GetVinculadoUseCase';

@Injectable()
export class GetVinculadoUseCase {
  constructor(
    @Inject(IILEX_PROCESSO_PORT)
    private readonly iilexProcesso: IilexProcessoPort,
    @Inject(TRIBUNAL_INFO_PORT)
    private readonly tribunalInfo: TribunalInfoPort,
    @Inject(PROCESSO_VINCULADO_STATUS_PORT)
    private readonly statusPort: ProcessoVinculadoStatusPort,
    @Inject(LOGGER_PORT)
    private readonly logger: LoggerPort,
    @Inject(CAPTURE_PROCESS_PORT)
    private readonly capturePort: CaptureProcessPort,
  ) {}

  async execute(input: GetVinculadoInput): Promise<GetVinculadoOutput> {
    const { idManager, document } = input;

    this.logger.log?.('Iniciando captura de processo vinculado', CONTEXT, [
      { operation: 'getVinculado', idManager, npu: document.N_PROCESSO },
    ]);
    this.logger.debug?.('Documento recebido', CONTEXT, [
      { operation: 'getVinculado', document },
    ]);

    if (!document.N_PROCESSO) {
      this.logger.error?.(
        'Número do processo é obrigatório',
        undefined,
        CONTEXT,
        [{ operation: 'getVinculado', idManager }],
      );
      throw new VinculadoValidationError('Número do processo é obrigatório');
    }

    this.logger.debug?.('Processo validado', CONTEXT, [
      {
        operation: 'getVinculado',
        npu: document.N_PROCESSO,
        processoOrigem: document.PROCESSO_ORIGEM ?? 'NÃO FORNECIDO',
      },
    ]);

    this.logger.log?.(
      'Verificando se processo principal já existe no Iilex',
      CONTEXT,
      [{ operation: 'getVinculado', npu: document.N_PROCESSO }],
    );

    const processoIilex = await this.iilexProcesso.queryProcesso(
      document.N_PROCESSO,
    );
    let processoOrigemIilex: QueryProcessoResult | null = null;

    if (document.PROCESSO_ORIGEM) {
      this.logger.log?.(
        'Verificando se processo origem existe no Iilex',
        CONTEXT,
        [
          {
            operation: 'getVinculado',
            npu: document.N_PROCESSO,
            processoOrigem: document.PROCESSO_ORIGEM,
          },
        ],
      );
      processoOrigemIilex = await this.iilexProcesso.queryProcesso(
        document.PROCESSO_ORIGEM,
      );
    } else {
      this.logger.warn?.('Processo origem não fornecido', CONTEXT, [
        { operation: 'getVinculado', npu: document.N_PROCESSO },
      ]);
    }

    const processoExiste = (processoIilex.registros?.registro?.length ?? 0) > 0;
    const processoOrigemExiste =
      (processoOrigemIilex?.registros?.registro?.length ?? 0) > 0;

    this.logger.debug?.('Status dos processos', CONTEXT, [
      {
        operation: 'getVinculado',
        npu: document.N_PROCESSO,
        processoExiste,
        processoOrigemExiste,
      },
    ]);

    if (processoExiste && processoOrigemExiste) {
      this.logger.log?.(
        'Ambos processos já existem no Iilex, atualizando processo original',
        CONTEXT,
        [
          {
            operation: 'getVinculado',
            npu: document.N_PROCESSO,
            processoOrigem: document.PROCESSO_ORIGEM,
          },
        ],
      );
      return this.processExistingProcess(
        document,
        processoIilex,
        processoOrigemIilex!,
      );
    }

    this.logger.log?.(
      'Processo ou processo origem não existem no Iilex, prosseguindo com envio para captura',
      CONTEXT,
      [
        {
          operation: 'getVinculado',
          npu: document.N_PROCESSO,
          processoOrigem: document.PROCESSO_ORIGEM,
        },
      ],
    );
    return this.processNewProcess(document);
  }

  private async processExistingProcess(
    document: VinculadoDocumentInput,
    processoIilex: QueryProcessoResult,
    processoOrigemIilex: QueryProcessoResult,
  ): Promise<GetVinculadoOutput> {
    const idRegistroProcesso =
      processoIilex.registros?.registro?.[0]?.idregistro;
    const idRegistroProcessoOrigem =
      processoOrigemIilex.registros?.registro?.[0]?.idregistro;

    if (!idRegistroProcesso || !idRegistroProcessoOrigem) {
      throw new IntegrationIilexError(
        'Processo encontrado sem idregistro (dados inválidos do Iilex)',
        {
          metadata: {
            npu: document.N_PROCESSO,
            processoOrigem: document.PROCESSO_ORIGEM,
            operation: 'processExistingProcess',
          },
        },
      );
    }

    this.logger.log?.('Processando processo vinculado existente', CONTEXT, [
      {
        operation: 'processExistingProcess',
        npu: document.N_PROCESSO,
        processoOrigem: document.PROCESSO_ORIGEM,
        idRegistroProcesso,
        idRegistroProcessoOrigem,
      },
    ]);

    try {
      this.logger.log?.('Iniciando vinculação de processos no Iilex', CONTEXT, [
        {
          operation: 'processExistingProcess',
          npu: document.N_PROCESSO,
          idprocesso: idRegistroProcesso,
          idvinculado: idRegistroProcessoOrigem,
          idmodulovinculado: 1,
        },
      ]);

      await this.iilexProcesso.vincularProcessos({
        idprocesso: idRegistroProcesso,
        idvinculado: idRegistroProcessoOrigem,
        idmodulovinculado: '1',
      });

      this.logger.log?.('Processos vinculados com sucesso no Iilex', CONTEXT, [
        {
          operation: 'processExistingProcess',
          npu: document.N_PROCESSO,
          processoOrigem: document.PROCESSO_ORIGEM,
        },
      ]);

      await this.updateStatusSafe('Concluído', document);
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      const message = err.message;
      this.logger.error?.(
        `Erro ao vincular processos no Iilex: ${message}`,
        err.stack,
        CONTEXT,
        [
          {
            operation: 'processExistingProcess',
            npu: document.N_PROCESSO,
            processoOrigem: document.PROCESSO_ORIGEM,
            detalhesErro: message,
          },
        ],
      );
      throw new IntegrationIilexError(
        `Erro ao vincular processos no Iilex: ${message}`,
        {
          cause: err instanceof Error ? err : undefined,
          metadata: {
            npu: document.N_PROCESSO,
            processoOrigem: document.PROCESSO_ORIGEM,
            operation: 'processExistingProcess',
          },
        },
      );
    }

    this.logger.log?.(
      'Processo vinculado existente processado com sucesso',
      CONTEXT,
      [
        {
          operation: 'processExistingProcess',
          npu: document.N_PROCESSO,
          processoOrigem: document.PROCESSO_ORIGEM,
          status: 'Concluído',
        },
      ],
    );

    return {
      success: true,
      message: 'Processos vinculados com sucesso no Iilex',
      processo: document.N_PROCESSO,
      processoOrigem: document.PROCESSO_ORIGEM,
      tribunal: 'N/A',
      uf: 'N/A',
      dataEnvio: new Date(),
      resultadoCaptura: null,
      tribunalInfo: {
        isSegundaInstancia: false,
        temMultiplosPortais: false,
        portaisDisponiveis: [],
        portalRecomendado: 'N/A',
      },
      dadosProcessoIilex: processoIilex,
      dadosProcessoOrigemIilex: processoOrigemIilex,
      idRegistroProcesso,
      idRegistroProcessoOrigem,
    };
  }

  private async processNewProcess(
    document: VinculadoDocumentInput,
  ): Promise<GetVinculadoOutput> {
    this.logger.log?.('Processando processo vinculado novo', CONTEXT, [
      { operation: 'processNewProcess', npu: document.N_PROCESSO },
    ]);

    const tribunalInfoResult = await this.tribunalInfo.getByNpu(
      document.N_PROCESSO,
    );

    if (!tribunalInfoResult.ok) {
      const errorMessage = (
        tribunalInfoResult as { ok: false; message: string }
      ).message;
      this.logger.error?.(
        `Não foi possível determinar tribunal e portal: ${errorMessage}`,
        undefined,
        CONTEXT,
        [
          {
            operation: 'processNewProcess',
            npu: document.N_PROCESSO,
            detalhesErro: errorMessage,
          },
        ],
      );
      throw new TribunalNotContemplatedError(
        `Processo ${document.N_PROCESSO} não é contemplado (possível segunda instância ou formato inválido)`,
      );
    }

    this.logger.log?.('Tribunal identificado', CONTEXT, [
      {
        operation: 'processNewProcess',
        npu: document.N_PROCESSO,
        tribunal: tribunalInfoResult.tribunal,
        portal: tribunalInfoResult.portal,
        uf: tribunalInfoResult.uf,
        temMultiplosPortais: tribunalInfoResult.temMultiplosPortais,
      },
    ]);

    const portalParaEnvio = tribunalInfoResult.temMultiplosPortais
      ? 'TODOS'
      : tribunalInfoResult.portal;

    this.logger.debug?.('Portal para envio definido', CONTEXT, [
      {
        operation: 'processNewProcess',
        npu: document.N_PROCESSO,
        portalParaEnvio,
      },
    ]);

    const dataAutuacao = document.DATA_AJUIZAMENTO
      ? document.DATA_AJUIZAMENTO instanceof Date
        ? document.DATA_AJUIZAMENTO
        : new Date(document.DATA_AJUIZAMENTO)
      : undefined;
    const classeProcessual = document.CLASSE_PROCESSO ?? document.TIPORITOACAO;
    const linkProcesso = undefined;
    const idTipoProc = 4;

    this.logger.log?.('Enviando documento para fila de captura', CONTEXT, [
      {
        operation: 'processNewProcess',
        npu: document.N_PROCESSO,
        tribunal: tribunalInfoResult.tribunal,
        portal: portalParaEnvio,
        classeProcessual,
        idTipoProc,
      },
    ]);

    await this.capturePort.enqueueCapture({
      nProcesso: document.N_PROCESSO,
      tribunal: tribunalInfoResult.tribunal,
      portal: portalParaEnvio,
      dataAutuacao,
      classeProcessual,
      linkProcesso,
      idTipoProc,
    });

    this.logger.log?.(
      'Documento enviado para fila de captura com sucesso',
      CONTEXT,
      [{ operation: 'processNewProcess', npu: document.N_PROCESSO }],
    );

    await this.updateStatusSafe('Em Captura', document);

    const tribunalInfoOutput: TribunalInfoOutput = {
      isSegundaInstancia: tribunalInfoResult.isSegundaInstancia ?? false,
      temMultiplosPortais: tribunalInfoResult.temMultiplosPortais ?? false,
      portaisDisponiveis: tribunalInfoResult.portaisDisponiveis ?? [],
      portalRecomendado: tribunalInfoResult.portalRecomendado ?? 'N/A',
    };

    return {
      success: true,
      message: 'Documento vinculado enviado para fila de captura com sucesso',
      processo: document.N_PROCESSO,
      tribunal: tribunalInfoResult.tribunal ?? 'N/A',
      portal: portalParaEnvio,
      uf: tribunalInfoResult.uf ?? 'N/A',
      dataEnvio: new Date(),
      resultadoCaptura: null,
      tribunalInfo: tribunalInfoOutput,
    };
  }

  private async updateStatusSafe(
    status: string,
    document: VinculadoDocumentInput,
  ): Promise<void> {
    try {
      await this.statusPort.updateStatus({
        processoOriginalId: document.N_PROCESSO,
        novoProcessoId: document.PROCESSO_ORIGEM ?? '',
        dataVinculacao: new Date().toISOString(),
        status,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error?.(
        `Erro ao atualizar status via StatusPort: ${message}`,
        error instanceof Error ? error.stack : undefined,
        CONTEXT,
        [
          {
            operation: 'updateStatusSafe',
            npu: document.N_PROCESSO,
            status,
            detalhesErro: message,
          },
        ],
      );
      // NÃO relança: mantém comportamento antigo (fluxo continua)
    }
  }
}
