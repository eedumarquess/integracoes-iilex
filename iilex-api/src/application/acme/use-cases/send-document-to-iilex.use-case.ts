import type { CapturedDocument } from '../../../domain/entities/captured-document';
import type { ProcessoJudicial } from '../../../domain/entities/processo-judicial';
import { Status } from '../../../domain/enums/status';
import type { LoggerPort } from '../../iilex/core/ports/logger.port';
import { CreateDocumentStatusUseCase } from '../../document/use-cases/create-document-status.use-case';
import { GetDocumentStatusUseCase } from '../../document/use-cases/get-document-status.use-case';
import { GetInfoCapturedDocumentsUseCase } from '../../document/use-cases/get-info-captured-documents.use-case';
import { UpdateDocumentStatusUseCase } from '../../document/use-cases/update-document-status.use-case';
import { SendDocumentToEsteiraEnviadosUseCase } from '../../iilex/documento/use-cases/send-document-to-esteira-enviados.use-case';
import { SendPastaIILEXToManagerUseCase } from '../../iilex/pasta/use-cases/send-pasta-iilex-to-manager.use-case';
import { GetLockedProcessesUseCase } from '../../process/use-cases/get-locked-processes.use-case';
import { UpdateStatusToErroNumeroProcessoUseCase } from '../../process/use-cases/update-status-to-erro-numero-processo.use-case';
import { UpdateStatusToProcessoJaCadastradoUseCase } from '../../process/use-cases/update-status-to-processo-ja-cadastrado.use-case';
import { ProcessoAdapter } from '../../../infrastructure/acme/processo.adapter';
import { PedidosFactory } from '../../../infrastructure/acme/factories/pedidos.factory';
import { PartesProcessuaisFactory } from '../../../infrastructure/acme/factories/partesprocessuais.factory';
import { isValidNPU } from '../../../infrastructure/shared/format-document-number';
import {
  cleanString,
  formatProcessClass,
} from '../../../infrastructure/shared/format-string';
import { getIIlexFieldsToUpdate } from '../helpers/get-iilex-fields-to-update';
import { verifyMissingFields } from '../helpers/verify-missing-fields';
import type {
  SendDocumentToIilexInput,
  SendDocumentToIilexOutput,
} from '../dtos';
import {
  DocumentNotFoundError,
  DocumentParseError,
  DocumentValidationError,
  LockAcquisitionError,
  ProcessAlreadyExistsError,
} from '../errors';
import type {
  AgendaAcmePort,
  CadastroPartiesPort,
  CitacaoAcmePort,
  AcmeConfigPort,
  AcmeLockPort,
  IilexAcmePort,
  VinculadoAcmePort,
} from '../ports';

const CONTEXT = 'SendDocumentToIilexUseCase';
const LOCK_TIMEOUT_MS = 30000;
const JUSTICA_FIELD = 'JUSTI\u00c7A';
const OBJETO_ACAO_FIELD = 'OBJETO PRINCIPAL DA A\u00c7\u00c3O';
const CITACAO_INTIMACAO = 'CITA\u00c7\u00c3O/INTIMA\u00c7\u00c3O';
const CARTA_PRECATORIA = 'CARTA PRECAT\u00d3RIA';

type ProcessoJudicialLike = ProcessoJudicial & Record<string, any>;

interface ParsedDocumentData {
  documentJudicial: ProcessoJudicialLike;
  partesProcessuais: Record<string, any>;
}

export class SendDocumentToIilexUseCase {
  constructor(
    private readonly getInfoCapturedDocuments: GetInfoCapturedDocumentsUseCase,
    private readonly createDocumentStatus: CreateDocumentStatusUseCase,
    private readonly updateDocumentStatus: UpdateDocumentStatusUseCase,
    private readonly getDocumentStatus: GetDocumentStatusUseCase,
    private readonly updateStatusToErroNumeroProcesso: UpdateStatusToErroNumeroProcessoUseCase,
    private readonly updateStatusToProcessoJaCadastrado: UpdateStatusToProcessoJaCadastradoUseCase,
    private readonly sendPastaIILEXToManager: SendPastaIILEXToManagerUseCase,
    private readonly sendDocumentToEsteiraEnviados: SendDocumentToEsteiraEnviadosUseCase,
    private readonly getLockedProcesses: GetLockedProcessesUseCase,
    private readonly cadastroParties: CadastroPartiesPort,
    private readonly iilex: IilexAcmePort,
    private readonly citacao: CitacaoAcmePort,
    private readonly vinculado: VinculadoAcmePort,
    private readonly agenda: AgendaAcmePort,
    private readonly config: AcmeConfigPort,
    private readonly lock: AcmeLockPort,
    private readonly logger?: LoggerPort,
  ) {}

  async execute(
    input: SendDocumentToIilexInput,
  ): Promise<SendDocumentToIilexOutput> {
    const document = await this.getDocumentById(input.idDocumento);
    const { documentJudicial, partesProcessuais } =
      this.parseDocumentData(document);
    const npu = documentJudicial?.N_PROCESSO ?? 'NPU_NAO_DISPONIVEL';
    const logPayload = { idDocumentoOrigem: input.idDocumento, npu };

    this.logger?.log(
      `Iniciando processamento para idDocumento: ${input.idDocumento}`,
      CONTEXT,
      [{ ...logPayload, operation: 'sendDocumentToIilex_start' }],
    );

    let lockHeld = false;

    try {
      await this.createDocumentStatus.execute(npu, Status.PENDENTE);
      this.validateDocument(documentJudicial, input.idDocumento);

      const shouldContinueForSpecialDocuments =
        await this.handleSpecialDocumentTypes(
          documentJudicial,
          document,
          logPayload,
        );

      if (!shouldContinueForSpecialDocuments) {
        this.logger?.log(
          'Processamento interrompido para documento especial (citacao).',
          CONTEXT,
          [
            {
              ...logPayload,
              operation: 'sendDocumentToIilex_stoppedForSpecialDocument',
            },
          ],
        );
        return { message: 'Documento processado como citacao especial', npu };
      }

      const exists = await this.validateAndPrepareDocumentForIilex(
        documentJudicial,
        input.idDocumento,
      );
      lockHeld = true;

      if (exists) {
        if (this.isProduction()) {
          await this.updateStatusToProcessoJaCadastrado.execute(
            input.idDocumento,
          );
        }
        await this.lock.releaseLock(npu);
        lockHeld = false;
        throw new ProcessAlreadyExistsError(
          `Processo ${npu} ja existe no sistema Iilex.`,
        );
      }

      await this.updateDocumentStatus.execute(npu, Status.VALIDADO);

      const { autor, reu, advogado } =
        await this.cadastroParties.registerParties(
          documentJudicial,
          partesProcessuais,
        );

      await this.updateDocumentStatus.execute(npu, Status.CADASTRO_PARTES);

      this.updateDocumentJudicialData(documentJudicial, autor, reu, advogado);
      await this.updateDocumentStatus.execute(npu, Status.PROCESSANDO_ILLEX);
      await this.changeValuesToIilexAPI(documentJudicial, npu);

      const { params, paramsHistorico, paramsPartesProcessuais } =
        this.prepareIilexParams(documentJudicial, autor, reu);

      const insertIntoModule = await this.insertDocumentIntoIilex(
        params,
        input.idDocumento,
      );

      await this.updateDocumentStatus.execute(npu, Status.CONCLUIDO);

      await this.handlePostInsertOperations(
        insertIntoModule,
        paramsHistorico,
        documentJudicial.PATH,
        paramsPartesProcessuais,
        document.idDocumento.toString(),
        params,
      );

      if (String(documentJudicial[JUSTICA_FIELD]) === '3') {
        await this.handleTrabalhistaProcess(
          insertIntoModule,
          partesProcessuais,
          params,
        );
      }

      await this.lock.releaseLock(npu);
      lockHeld = false;

      return {
        ...(insertIntoModule as Record<string, unknown>),
        idExterno: insertIntoModule?.id as string | number | undefined,
        npu,
      };
    } catch (error) {
      if (lockHeld) {
        await this.lock.releaseLock(npu);
      }

      await this.updateDocumentStatus.execute(npu, Status.ERRO);
      throw error;
    }
  }

  async cleanupOrphanedLocks(): Promise<void> {
    try {
      const lockedProcesses = await this.getLockedProcesses.execute();

      for (const process of lockedProcesses) {
        const lockExists = await this.lock.isLocked(process.npu);
        if (!lockExists) {
          await this.updateDocumentStatus.execute(process.npu, Status.ERRO);
          this.logger?.warn(
            `Lock orfao limpo para NPU ${process.npu}`,
            CONTEXT,
            [{ npu: process.npu, operation: 'cleanupOrphanedLocks_cleaned' }],
          );
        }
      }
    } catch (error) {
      this.logger?.error(
        'Erro ao limpar locks orfaos',
        error instanceof Error ? error.stack : undefined,
        CONTEXT,
        [
          {
            operation: 'cleanupOrphanedLocks_error',
            error: error instanceof Error ? error.message : String(error),
          },
        ],
      );
    }
  }

  private async getDocumentById(
    idDocumento: string,
  ): Promise<CapturedDocument> {
    const allDocuments = await this.getInfoCapturedDocuments.execute();
    let document = allDocuments.find(
      (doc) => String(doc.idDocumento) === idDocumento,
    );

    if (idDocumento === '999999999999') {
      document = this.getMockDocument();
    }

    if (!document) {
      throw new DocumentNotFoundError(
        `Documento com ID ${idDocumento} nao encontrado no banco de dados.`,
      );
    }

    return document;
  }

  private parseDocumentData(document: CapturedDocument): ParsedDocumentData {
    try {
      const documentJudicial = JSON.parse(
        document.processoJudicial as string,
      ) as ProcessoJudicialLike;
      const partesProcessuais = JSON.parse(
        document.partesProcessuais as string,
      ) as Record<string, any>;
      return { documentJudicial, partesProcessuais };
    } catch (error) {
      throw new DocumentParseError(
        `Erro ao fazer parse do JSON do documento ID ${document.idDocumento}`,
        error,
      );
    }
  }

  private validateDocument(
    documentJudicial: ProcessoJudicialLike,
    idDocumento: string,
  ): void {
    const missingFields = verifyMissingFields(documentJudicial);

    if (missingFields.length > 0) {
      throw new DocumentValidationError(
        `O processo ${documentJudicial.N_PROCESSO} possui campos obrigatorios ausentes: ${missingFields.join(', ')}.`,
      );
    }

    if (!isValidNPU(documentJudicial.N_PROCESSO)) {
      void this.updateStatusToErroNumeroProcesso.execute(idDocumento);
    }
  }

  private async validateAndPrepareDocumentForIilex(
    documentJudicial: ProcessoJudicialLike,
    idDocumento: string,
  ): Promise<boolean> {
    const npu = documentJudicial.N_PROCESSO;
    let lockAcquired = false;

    try {
      lockAcquired = await this.lock.acquireLock(npu, LOCK_TIMEOUT_MS);

      if (!lockAcquired) {
        throw new LockAcquisitionError(
          `Processo ${npu} esta sendo processado por outro request.`,
        );
      }

      const currentStatus = await this.getDocumentStatus.execute(npu);
      if (currentStatus?.status === Status.EM_PROCESSAMENTO_LOCK) {
        await this.sleep(5000);
        const updatedStatus = await this.getDocumentStatus.execute(npu);
        if (updatedStatus?.status === Status.EM_PROCESSAMENTO_LOCK) {
          throw new LockAcquisitionError(
            `Processo ${npu} ainda esta sendo processado.`,
          );
        }
      }

      await this.updateDocumentStatus.execute(
        npu,
        Status.EM_PROCESSAMENTO_LOCK,
      );
      return this.verifyProcessExistenceWithRetry(npu, idDocumento);
    } catch (error) {
      if (lockAcquired) {
        await this.lock.releaseLock(npu);
      }
      await this.updateDocumentStatus.execute(npu, Status.ERRO);
      throw error;
    }
  }

  private async verifyProcessExistenceWithRetry(
    npu: string,
    idDocumento: string,
  ): Promise<boolean> {
    const maxRetries = 3;
    const baseDelay = 1000;
    let retryCount = 0;

    while (retryCount < maxRetries) {
      try {
        const exists = await this.iilex.verificarExistenciaProcesso(npu);
        if (exists && this.isProduction()) {
          await this.updateStatusToProcessoJaCadastrado.execute(idDocumento);
        }
        return exists;
      } catch (error) {
        retryCount += 1;
        if (retryCount >= maxRetries) {
          throw error;
        }
        await this.sleep(baseDelay * Math.pow(2, retryCount - 1));
      }
    }

    return false;
  }

  private async handleSpecialDocumentTypes(
    documentJudicial: ProcessoJudicialLike,
    document: CapturedDocument,
    logPayload: Record<string, unknown>,
  ): Promise<boolean> {
    const useCitacaoModule = this.resolveBoolean(
      this.config.get('system.citacao'),
    );

    if (!useCitacaoModule) {
      return true;
    }

    if (
      cleanString(documentJudicial.TIPO_DOCUMENTO) ===
      cleanString(CITACAO_INTIMACAO)
    ) {
      const rito = cleanString(documentJudicial.TIPORITOACAO);
      const isVinculado =
        rito === cleanString('AGRAVO') ||
        rito === cleanString(CARTA_PRECATORIA) ||
        rito === cleanString('INCIDENTE DE FALSIDADE');

      const documentToUse = documentJudicial.N_PROCESSO
        ? documentJudicial
        : (document as unknown as ProcessoJudicialLike);

      if (isVinculado) {
        void this.vinculado
          .processarVinculado(document.idDocumento.toString(), documentToUse)
          .catch((error) => {
            this.logger?.error(
              `Erro ao processar vinculado para documento ${document.idDocumento}`,
              error instanceof Error ? error.stack : undefined,
              CONTEXT,
              [{ ...logPayload, operation: 'handleVinculado_error' }],
            );
          });
        return true;
      }

      await this.citacao.processarCitacao(
        document.idDocumento.toString(),
        documentToUse,
      );
      return false;
    }

    return true;
  }

  private updateDocumentJudicialData(
    documentJudicial: ProcessoJudicialLike,
    autorCadastrado: Array<string | number>,
    reuCadastrado: Array<string | number>,
    advogadoCadastrado: Array<string | number>,
  ) {
    const environment = String(this.config.get('NODE_ENV') ?? '');

    documentJudicial.AUTOR = String(autorCadastrado[0]);
    documentJudicial.REU_PRINCIPAL = this.getReuPrincipal(
      reuCadastrado,
      environment,
    );
    documentJudicial.ADVOGADO_OFENSOR = String(advogadoCadastrado[0]);
    documentJudicial.CLASSE_PROCESSO = formatProcessClass(
      String(documentJudicial[JUSTICA_FIELD]),
    );

    if (documentJudicial.tipo_imagem === 'OFICIO')
      documentJudicial.tipo_imagem = '';
    if (documentJudicial.tipo_imagem === 'FISICO POA') {
      documentJudicial.tipo_imagem = 'Fisico - POA';
    }
    if (documentJudicial.tipo_imagem === 'FISICO SP') {
      documentJudicial.tipo_imagem = 'Fisico - SP';
    }
  }

  private getReuPrincipal(
    reuCadastrado: Array<string | number>,
    environment: string,
  ): string {
    const reus = reuCadastrado.map((value) => String(value));

    if (reus.includes('1001')) {
      return environment === 'production' ? '1001' : '9001';
    }

    if (reus.includes('1002')) {
      return environment === 'production' ? '1002' : '9002';
    }

    return reus[0];
  }

  private prepareIilexParams(
    documentJudicial: ProcessoJudicialLike,
    autorCadastrado: Array<string | number>,
    reuCadastrado: Array<string | number>,
  ) {
    const environment = String(this.config.get('NODE_ENV') ?? '');
    const params = ProcessoAdapter.adapter(documentJudicial);
    const paramsHistorico =
      params['Historico'] ?? params['Hist\u00f3rico'] ?? {};
    const paramsPartesProcessuais = PartesProcessuaisFactory.adapter({
      autor: autorCadastrado as string[],
      reu: reuCadastrado as string[],
      environment,
    });

    return { params, paramsHistorico, paramsPartesProcessuais };
  }

  private async insertDocumentIntoIilex(
    params: Record<string, any>,
    idDocumento?: string,
  ): Promise<Record<string, any>> {
    const insertIntoModule = await this.iilex.insertInModule({
      module: 'Judicial',
      params,
      idDocumento,
    });

    if (insertIntoModule?.sucesso === false) {
      throw new Error(
        String(insertIntoModule?.mensagem ?? 'Falha na insercao'),
      );
    }

    return insertIntoModule;
  }

  private async handlePostInsertOperations(
    insertIntoModule: Record<string, any>,
    paramsHistorico: Record<string, any>,
    path: string,
    paramsPartesProcessuais: Record<string, any>,
    idDocumento: string,
    params: Record<string, any>,
  ): Promise<void> {
    try {
      paramsHistorico.idprocesso = insertIntoModule.id;
      paramsHistorico.tipoArquivoId = this.isProduction() ? 5 : 2;
      await this.iilex.sendHistorico(paramsHistorico, path, idDocumento);
    } catch (error) {
      this.logger?.error(
        `Erro ao enviar historico (nao critico): ${error instanceof Error ? error.message : String(error)}`,
        error instanceof Error ? error.stack : undefined,
        CONTEXT,
      );
    }

    try {
      paramsPartesProcessuais.idprocesso = insertIntoModule.id;
      await this.iilex.sendPartesProcessuais(
        paramsPartesProcessuais,
        idDocumento,
      );
    } catch (error) {
      this.logger?.error(
        `Erro ao enviar partes processuais (nao critico): ${error instanceof Error ? error.message : String(error)}`,
        error instanceof Error ? error.stack : undefined,
        CONTEXT,
      );
    }

    try {
      await this.agenda.sendAgendaAutomatization(insertIntoModule.id, params);
    } catch (error) {
      this.logger?.error(
        `Erro ao enviar agenda: ${error instanceof Error ? error.message : String(error)}`,
        error instanceof Error ? error.stack : undefined,
        CONTEXT,
      );
    }

    if (!this.isProduction()) {
      return;
    }

    const consultaProcesso = await this.iilex.queryModulesAndSubmodules({
      module: 1,
      params: { texto1: `"${params.texto1}"` },
    });

    if (consultaProcesso?.registros?.registro?.length > 0) {
      const idRegistro = consultaProcesso.registros.registro[0].idregistro;
      await this.sendPastaIILEXToManager.execute(idDocumento, idRegistro);
    }

    await this.sendDocumentToEsteiraEnviados.execute(idDocumento);
  }

  private async handleTrabalhistaProcess(
    insertIntoModule: Record<string, any>,
    partesProcessuais: Record<string, any>,
    params: Record<string, any>,
  ): Promise<void> {
    if (this.resolveBoolean(this.config.get('USE_PEDIDOS_MODULE'))) {
      return;
    }

    const pedidos =
      partesProcessuais.PEDIDOS?.split('|').map((item: string) =>
        item.trim(),
      ) || [];
    const valores =
      partesProcessuais.VALORES?.split('|').map((item: string) =>
        item.trim(),
      ) || [];

    const paramsPedidos = PedidosFactory.adapter({
      idprocesso: String(insertIntoModule.id),
      empresa: String(params.idpessoa1),
      adverso: String(params.idpessoa2),
      n_cnj: String(params.texto1),
      pedidos,
      valores,
    });

    for (const pedidoParams of paramsPedidos.pedidos) {
      const configuracoesPedidos = await this.iilex.queryFieldsAndSettings(62);
      const pedidosLabel =
        configuracoesPedidos.modulos.modulo[0].campos.campo.find(
          (campo: { label: string }) => campo.label === 'Pedido',
        );

      const valorPedido = pedidosLabel.valores.valor.find(
        (campo: { label: string }) =>
          campo.label.toLowerCase() === pedidoParams.idtabaux6.toLowerCase(),
      );

      pedidoParams.idtabaux6 = valorPedido.id ? valorPedido.id : null;

      const pedido = await this.iilex.insertInModule({
        module: 'Pedidos',
        params: pedidoParams as unknown as Record<string, unknown>,
      });

      await this.iilex.vincularPedidoComProcesso({
        idprocesso: String(insertIntoModule.id),
        idvinculado: String(pedido.id),
        idmodulovinculado: '62',
      });
    }
  }

  private async changeValuesToIilexAPI(
    document: ProcessoJudicialLike,
    npu: string,
  ): Promise<ProcessoJudicialLike> {
    const fieldsToUpdate = getIIlexFieldsToUpdate(document);

    for (const field of fieldsToUpdate) {
      try {
        const result = await this.iilex.getInfoByConfiguration(
          field.idModulo,
          field.nomeSubmodulo,
          field.campoTabela,
          field.value,
        );
        const updatedValue: number | string = result.found
          ? result.id
          : (result as { found: false; value: string }).value;

        document[field.field] = updatedValue;
      } catch (error) {
        this.logger?.error(
          `Erro ao atualizar campo ${field.field}`,
          error instanceof Error ? error.stack : undefined,
          CONTEXT,
          [
            {
              operation: 'changeValuesToIilexAPI_error',
              npu,
              field: field.field,
            },
          ],
        );
      }
    }

    return document;
  }

  private resolveBoolean(value: unknown): boolean {
    if (typeof value === 'boolean') {
      return value;
    }
    if (typeof value === 'number') {
      return value === 1;
    }
    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      return (
        normalized === 'true' || normalized === '1' || normalized === 'yes'
      );
    }
    return false;
  }

  private isProduction(): boolean {
    return (
      String(this.config.get('NODE_ENV') ?? '').toLowerCase() === 'production'
    );
  }

  private async sleep(ms: number): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }

  private getMockDocument(): CapturedDocument {
    return {
      idDocumento: 100000000001,
      processoJudicial: JSON.stringify({
        N_PROCESSO: '0000002-22.2024.8.16.0001',
        AUTOR: 'FULANO DE TAL',
        CPF_CNPJ: '111.444.777-35',
        REUPRINCIPAL: 'ACME SOCIEDADE DE CREDITO DIRETO S.A',
        CPFCNPJREU: '11.222.333/0001-81',
        UF: 'MT',
        COMARCA: 'CUIABA',
        ORGAO: '',
        DATAINICIAL: '22/10/2024',
        PRODUTO: 'EMPRESTIMO CONSIGNADO',
        TIPORITOACAO: 'PROCEDIMENTO COMUM',
        VALOR_CAUSA: '10000.00',
        TIPO_ARQUIVO: '.PDF',
        PATH: '/FILESERVER/CARGA/CARGA_MANEGER/E0001/D000001/0001/000000000001_000000001.PDF',
        DATA_AUDIENCIA: '22/10/2024',
        ESCRITORIO: '',
        FASE_PROCESSUAL: 'CONHECIMENTO',
        TIPO_DOCUMENTO: 'INICIAL',
        PROCESSO_ORIGEM: '0000003-33.2024.8.11.0001',
        DATA_CITACAO: '22/10/2024',
        ESTADO: '',
        DATA_AJUIZAMENTO: '22/10/2024',
        [JUSTICA_FIELD]: 'ESTADUAL',
        DESCONTOS_CONTA_BANCARIA: 'NAO',
        PEDIDOS: '',
        [OBJETO_ACAO_FIELD]: '',
      }),
      partesProcessuais: JSON.stringify({
        ADVOGADO_PARTE_ADVERSA: 'BELTRANO DE TAL',
        NUMERO_OAB: '123456',
      }),
    };
  }
}
