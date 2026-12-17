import { FileStoragePort } from '../../core/ports/file-storage.port';
import { IilexApiPort } from '../../core/ports/iilex-api.port';
import { LoggerPort } from '../../core/ports/logger.port';
import { PathResolverPort } from '../../core/ports/path-resolver.port';
import { ProcessoErroPort } from '../../core/ports/processo-erro.port';
import { SendHistoricoConfigPort } from '../ports/send-historico-config.port';
import { TipoAndamentoPort } from '../ports/tipo-andamento.port';
import { SendHistoricoInput } from '../dto/send-historico-input.dto';
import { SendHistoricoResult } from '../dto/send-historico-result.dto';
import { reportErroDocumento } from '../../core/services/report-erro-documento';
import { IilexHistoricoMapper } from '../mappers/iilex-historico.mapper';
import { MissingDescricaoError } from '../errors/missing-descricao.error';
import { AttachDocumentoFailedError } from '../errors/attach-documento-failed.error';
import { EmptyFilePathError, FileNotFoundError } from '../../core/errors';

/** Contrato do que anexa documento (ex.: SendDocumentUseCase). */
export interface AttachDocumentoRunner {
  execute(
    params: Record<string, unknown>,
    filePath: string,
    idDocumento?: string,
  ): Promise<unknown>;
}

/**
 * Use case puro: coordena regras de envio de histórico ao Iilex.
 * Sem dependência do Nest; recebe ports por construtor.
 */
export class SendHistorico {
  constructor(
    private readonly iilexApi: IilexApiPort,
    private readonly fileStorage: FileStoragePort,
    private readonly pathResolver: PathResolverPort,
    private readonly logger: LoggerPort,
    private readonly processoErro: ProcessoErroPort,
    private readonly tipoAndamento: TipoAndamentoPort,
    private readonly config: SendHistoricoConfigPort,
    private readonly attachDocumento: AttachDocumentoRunner,
  ) {}

  async execute(input: SendHistoricoInput): Promise<SendHistoricoResult> {
    const startTime = Date.now();

    this.logger.log('Iniciando sendHistorico', 'SendHistorico', [
      {
        operation: 'sendHistorico_start',
        idprocesso: input.idprocesso,
        filePath: input.filePath,
        idDocumento: input.idDocumento,
      },
    ]);

    if (!input.descricao || input.descricao.trim() === '') {
      throw new MissingDescricaoError();
    }

    if (!input.filePath || input.filePath.trim() === '') {
      this.logger.warn(
        'Caminho do arquivo vazio. Historico nao sera criado para evitar registro vazio.',
        'SendHistorico',
        [
          {
            operation: 'sendHistorico_validation',
            idprocesso: input.idprocesso,
            descricao: input.descricao,
          },
        ],
      );
      throw new EmptyFilePathError();
    }

    const resolvedPath = this.pathResolver.resolve(input.filePath);
    const fileExists = await this.fileStorage.exists(resolvedPath);
    if (!fileExists) {
      this.logger.error(
        `Arquivo nao encontrado: ${input.filePath}. Historico nao sera criado para evitar registro vazio.`,
        undefined,
        'SendHistorico',
        [
          {
            operation: 'sendHistorico_file_not_found',
            idprocesso: input.idprocesso,
            filePath: input.filePath,
            idDocumento: input.idDocumento,
          },
        ],
      );
      if (input.idDocumento) {
        await reportErroDocumento(
          input.idDocumento,
          'arquivo nao encontrado',
          { filePath: input.filePath, idprocesso: input.idprocesso },
          this.processoErro,
          this.logger,
        );
      }
      throw new FileNotFoundError(input.filePath);
    }

    const tipoAndamentoId = await this.tipoAndamento.findIdByDescricao(
      input.descricao,
    );

    const payloadHistorico = IilexHistoricoMapper.toHistoricoRequest(
      input,
      tipoAndamentoId,
      input.extraPayload,
    );

    const historicosPath = this.config.getHistoricosPath();
    const result = await this.iilexApi.post<{
      id?: string | number;
      data?: unknown;
    }>(historicosPath, undefined, payloadHistorico);

    const idHistorico = result?.id;
    const duration = Date.now() - startTime;

    this.logger.log('Historico criado com sucesso no Iilex', 'SendHistorico', [
      {
        operation: 'sendHistorico_created',
        idprocesso: input.idprocesso,
        idhistorico: idHistorico,
        descricao: input.descricao,
        duration,
      },
    ]);

    const defaultTipoArquivoId = this.config.getDefaultTipoArquivoId();
    const tipoArquivoId = input.tipoArquivoId ?? defaultTipoArquivoId;
    const payloadDocumento = IilexHistoricoMapper.toDocumentoAnexoPayload(
      input,
      idHistorico as string | number,
      tipoArquivoId,
    );

    try {
      await this.attachDocumento.execute(
        payloadDocumento as Record<string, unknown>,
        input.filePath,
        input.idDocumento,
      );

      this.logger.log(
        'Documento anexado ao historico com sucesso',
        'SendHistorico',
        [
          {
            operation: 'sendHistorico_attach_ok',
            idprocesso: input.idprocesso,
            idhistorico: idHistorico,
            idDocumento: input.idDocumento,
          },
        ],
      );
    } catch (error: unknown) {
      this.logger.error(
        `Erro ao anexar documento ao historico criado: ${error instanceof Error ? error.message : String(error)}. Historico ID: ${idHistorico}`,
        error instanceof Error ? error.stack : undefined,
        'SendHistorico',
        [
          {
            operation: 'sendHistorico_attach_error',
            idprocesso: input.idprocesso,
            idhistorico: idHistorico,
            filePath: input.filePath,
            idDocumento: input.idDocumento,
          },
        ],
      );

      if (input.idDocumento) {
        await reportErroDocumento(
          input.idDocumento,
          'erro ao anexar documento',
          { idhistorico: idHistorico, idprocesso: input.idprocesso },
          this.processoErro,
          this.logger,
        );
      }

      throw new AttachDocumentoFailedError(
        idHistorico as string | number,
        input.filePath,
        error instanceof Error ? error.message : String(error),
        error,
      );
    }

    return {
      idHistorico: idHistorico as string | number,
      idprocesso: input.idprocesso,
    };
  }
}
