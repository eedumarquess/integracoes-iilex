/**
 * Use case de aplicação: processar citação.
 * Coordena o fluxo sem depender de Nest, axios, fs, path ou process.env.
 */

import type { TribunalInfo } from '../../../domain/citacao/tribunal-info';
import {
  assertNpu,
  resolveDataFormatada,
  resolvePortalParaEnvio,
} from '../../../domain/citacao/citacao-domain';
import type { ProcessarCitacaoInput } from '../dtos/processar-citacao.input';
import type {
  ProcessarCitacaoOutput,
  ProcessarCitacaoTribunalInfo,
} from '../dtos/processar-citacao.output';
import type {
  IilexCitacaoPort,
  HistoricoCitacaoInput,
} from '../ports/iilex-citacao.port';
import type { CaptureQueuePort } from '../ports/capture-queue.port';
import type { ProcessStatusPort } from '../ports/process-status.port';
import type { CitacaoPathResolverPort } from '../ports/citacao-path-resolver.port';
import type { TribunalResolverPort } from '../ports/tribunal-resolver.port';
import type { CitacaoConfigPort } from '../ports/citacao-config.port';
import type { CitacaoLoggerPort } from '../ports/logger.port';
import type { FileStoragePort } from '../../iilex/core/ports/file-storage.port';
import { TribunalNotSupportedError, IilexQueryFailedError } from '../errors';

const CONTEXT = 'ProcessarCitacaoUseCase';

function defaultTribunalInfo(): ProcessarCitacaoTribunalInfo {
  return {
    isSegundaInstancia: false,
    temMultiplosPortais: false,
    portaisDisponiveis: [],
    portalRecomendado: 'N/A',
  };
}

function tribunalInfoToOutput(ti: TribunalInfo): ProcessarCitacaoTribunalInfo {
  return {
    isSegundaInstancia: ti.isSegundaInstancia,
    temMultiplosPortais: ti.temMultiplosPortais,
    portaisDisponiveis: ti.portaisDisponiveis ?? [],
    portalRecomendado:
      ti.portalRecomendado ?? (ti.temMultiplosPortais ? 'TODOS' : ti.portal),
  };
}

export class ProcessarCitacaoUseCase {
  constructor(
    private readonly iilex: IilexCitacaoPort,
    private readonly captureQueue: CaptureQueuePort,
    private readonly processStatus: ProcessStatusPort,
    private readonly fileStorage: FileStoragePort,
    private readonly pathResolver: CitacaoPathResolverPort,
    private readonly tribunalResolver: TribunalResolverPort,
    private readonly config: CitacaoConfigPort,
    private readonly logger: CitacaoLoggerPort,
  ) {}

  async execute(input: ProcessarCitacaoInput): Promise<ProcessarCitacaoOutput> {
    const { idManager, document } = input;
    const npu = assertNpu(document);

    this.logger.log('Iniciando captura de citação', {
      context: CONTEXT,
      op: 'getCitacao',
      idManager,
      npu,
    });
    this.logger.debug?.('Documento recebido', {
      context: CONTEXT,
      op: 'getCitacao',
      document,
    });

    this.logger.debug?.('Processo validado', {
      context: CONTEXT,
      op: 'getCitacao',
      npu,
    });
    this.logger.log('Verificando se processo já existe no Iilex', {
      context: CONTEXT,
      op: 'getCitacao',
      npu,
    });

    let queryResult;
    try {
      queryResult = await this.iilex.queryProcessByNpu(npu);
    } catch (err) {
      this.logger.error?.(
        `Erro na consulta ao Iilex: ${err instanceof Error ? err.message : String(err)}`,
        {
          context: CONTEXT,
          op: 'getCitacao',
          npu,
          codigoErro: (err as { code?: string })?.code,
          detalhesErro: String(err),
          trace: err instanceof Error ? err.stack : undefined,
        },
      );
      throw new IilexQueryFailedError(
        `Erro ao consultar processo no Iilex: ${err instanceof Error ? err.message : String(err)}`,
        err,
      );
    }

    this.logger.debug?.('Resultado consulta Iilex', {
      context: CONTEXT,
      op: 'getCitacao',
      npu,
      temRegistros: queryResult.exists,
      quantidadeRegistros: queryResult.exists ? 1 : 0,
    });

    if (queryResult.exists) {
      this.logger.log(
        'Processo já existe no Iilex, atualizando processo original',
        {
          context: CONTEXT,
          op: 'getCitacao',
          npu,
          idProcessoIilex: queryResult.idProcesso,
        },
      );
      return this.processarExistente(
        document,
        queryResult.idProcesso,
        idManager,
      );
    }

    this.logger.log(
      'Processo não existe no Iilex, prosseguindo com envio para captura',
      {
        context: CONTEXT,
        op: 'getCitacao',
        npu,
      },
    );
    return this.processarNovo(document, npu);
  }

  private async processarExistente(
    document: ProcessarCitacaoInput['document'],
    idProcessoIilex: string,
    _idManager: string,
  ): Promise<ProcessarCitacaoOutput> {
    const npu = document.N_PROCESSO!;
    this.logger.log('Processando processo existente', {
      context: CONTEXT,
      op: 'processExistingProcess',
      npu,
      idProcessoIilex,
    });

    const dataFormatada = resolveDataFormatada(document);
    let idTabAux1 = '';
    try {
      idTabAux1 = await this.iilex.getIdTabAux1ByFormaRecebimento(
        document.FORMA_RECEBIMENTO ?? 'PADRAO',
      );
    } catch {
      idTabAux1 = '';
    }

    this.logger.debug?.('Atualizando processo no Iilex', {
      context: CONTEXT,
      op: 'processExistingProcess',
      npu,
      dataFormatada,
      idTabAux1,
    });

    await this.iilex.updateProcess(npu, {
      data12: dataFormatada,
      idtabaux1: idTabAux1,
    });

    const filePath = (document.PATH ?? '').trim();
    if (!filePath) {
      this.logger.warn?.(
        'Documento sem PATH definido. Histórico não será criado para evitar registro vazio.',
        {
          context: CONTEXT,
          op: 'processExistingProcess',
          npu,
          idProcessoIilex,
          idDocumento: document.idDocumento ?? document.ID_DOCUMENTO,
        },
      );
      await this.atualizarStatusSeHabilitado('Concluído', document, npu);
      return this.buildOutputExistente(
        npu,
        'Processo atualizado no Iilex, mas histórico não foi criado (arquivo não disponível)',
      );
    }

    const runtime = this.config.getRuntime();
    const sourcePath = this.pathResolver.resolveSourcePath(
      filePath,
      runtime.env,
    );
    const fileExists = await this.fileStorage.exists(sourcePath);

    if (!fileExists) {
      this.logger.warn?.(
        'Arquivo não encontrado. Histórico não será criado para evitar registro vazio.',
        {
          context: CONTEXT,
          op: 'processExistingProcess',
          npu,
          idProcessoIilex,
          idDocumento: document.idDocumento ?? document.ID_DOCUMENTO,
        },
      );
      await this.atualizarStatusSeHabilitado('Concluído', document, npu);
      return this.buildOutputExistente(
        npu,
        'Processo atualizado no Iilex, mas histórico não foi criado (arquivo não encontrado)',
      );
    }

    this.logger.debug?.('Enviando histórico para processo', {
      context: CONTEXT,
      op: 'processExistingProcess',
      npu,
      idProcessoIilex,
      sourcePath,
    });

    const tipoArquivoId = runtime.env === 'production' ? 5 : 2;
    const usuarioCadastro = runtime.env === 'production' ? '51' : '41';
    const hoje = new Date().toISOString().split('T')[0];

    const historicoInput: HistoricoCitacaoInput = {
      Data_do_histórico: dataFormatada,
      Data_do_Cadastro: hoje,
      Usuário_cadastro: usuarioCadastro,
      Descrição: 'Citação',
      Farol: '',
      Histórico: '',
      idprocesso: idProcessoIilex,
      tipoArquivoId,
    };
    await this.iilex.sendHistorico(historicoInput, sourcePath);

    await this.atualizarStatusSeHabilitado('Concluído', document, npu);
    this.logger.log('Processo existente atualizado com sucesso no Iilex', {
      context: CONTEXT,
      op: 'processExistingProcess',
      npu,
      idProcessoIilex,
      status: 'Concluído',
    });

    return this.buildOutputExistente(
      npu,
      'Processo já existia no Iilex e foi atualizado com sucesso',
    );
  }

  private buildOutputExistente(
    processo: string,
    message: string,
  ): ProcessarCitacaoOutput {
    return {
      success: true,
      message,
      processo,
      tribunal: 'N/A',
      portal: 'N/A',
      uf: 'N/A',
      dataEnvio: new Date(),
      resultadoCaptura: null,
      tribunalInfo: defaultTribunalInfo(),
    };
  }

  private async processarNovo(
    document: ProcessarCitacaoInput['document'],
    npu: string,
  ): Promise<ProcessarCitacaoOutput> {
    this.logger.log('Processando processo novo', {
      context: CONTEXT,
      op: 'processNewProcess',
      npu,
    });

    const tribunalInfo = this.tribunalResolver.resolveByNpu(npu);
    if (!tribunalInfo) {
      this.logger.error?.('Não foi possível determinar tribunal e portal', {
        context: CONTEXT,
        op: 'processNewProcess',
        npu,
        detalhesErro: 'tribunal null',
      });
      throw new TribunalNotSupportedError(npu);
    }

    this.logger.log('Tribunal identificado', {
      context: CONTEXT,
      op: 'processNewProcess',
      npu,
      tribunal: tribunalInfo.tribunal,
      portal: tribunalInfo.portal,
      uf: tribunalInfo.uf,
      temMultiplosPortais: tribunalInfo.temMultiplosPortais,
    });

    const portalParaEnvio = resolvePortalParaEnvio(tribunalInfo);
    this.logger.debug?.('Portal para envio definido', {
      context: CONTEXT,
      op: 'processNewProcess',
      npu,
      portalParaEnvio,
    });

    const dataAutuacao = document.DATA_AJUIZAMENTO
      ? new Date(document.DATA_AJUIZAMENTO as string | Date)
      : new Date();
    const classeProcessual = document.CLASSE_PROCESSO ?? document.TIPORITOACAO;
    const linkProcesso = null;
    const idTipoProc = 4;

    this.logger.log('Enviando documento para fila de captura', {
      context: CONTEXT,
      op: 'processNewProcess',
      npu,
      tribunal: tribunalInfo.tribunal,
      portal: portalParaEnvio,
      classeProcessual,
    });

    const resultadoCaptura = await this.captureQueue.enqueueCapture({
      npu,
      tribunal: tribunalInfo.tribunal,
      portal: portalParaEnvio,
      dataAutuacao,
      classeProcessual,
      linkProcesso,
      idTipoProc,
    });

    this.logger.log('Documento enviado para fila de captura com sucesso', {
      context: CONTEXT,
      op: 'processNewProcess',
      npu,
      resultadoCaptura,
    });

    await this.atualizarStatusSeHabilitado('Em Captura', document, npu);

    return {
      success: true,
      message: 'Documento enviado para fila de captura com sucesso',
      processo: npu,
      tribunal: tribunalInfo.tribunal,
      portal: portalParaEnvio,
      uf: tribunalInfo.uf,
      dataEnvio: new Date(),
      resultadoCaptura: resultadoCaptura ?? null,
      tribunalInfo: tribunalInfoToOutput(tribunalInfo),
    };
  }

  private async atualizarStatusSeHabilitado(
    status: 'Concluído' | 'Em Captura',
    document: ProcessarCitacaoInput['document'],
    npu: string,
  ): Promise<void> {
    if (!this.config.isCitacaoModuleEnabled()) {
      this.logger.debug?.(
        'Módulo Citação desabilitado, pulando atualização de status via HTTP',
        { context: CONTEXT, op: 'updateProcessStatus', npu, status },
      );
      return;
    }
    const dataRecebimento =
      document.DATA_CITACAO != null
        ? typeof document.DATA_CITACAO === 'string'
          ? document.DATA_CITACAO
          : document.DATA_CITACAO instanceof Date
            ? document.DATA_CITACAO.toISOString()
            : new Date().toISOString()
        : new Date().toISOString();
    await this.processStatus.updateStatus({
      processoId: npu,
      dataRecebimento,
      formaRecebimento: document.FORMA_RECEBIMENTO ?? 'PADRAO',
      status,
    });
  }
}
