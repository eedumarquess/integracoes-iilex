import { Inject, Injectable } from '@nestjs/common';
import type {
  SendDocumentInput,
  SendDocumentParams,
  SendDocumentResult,
} from '../dto';
import {
  EmptyFileError,
  InvalidSendDocumentInputError,
  UploadFailedError,
} from '../errors';
import { EmptyFilePathError, FileNotFoundError } from '../../core/errors';
import { FileStoragePort } from '../../core/ports/file-storage.port';
import { IilexApiPort } from '../../core/ports/iilex-api.port';
import { LoggerPort } from '../../core/ports/logger.port';
import { PathResolverPort } from '../../core/ports/path-resolver.port';
import {
  FILE_STORAGE_PORT,
  IILEX_API_PORT,
  LOGGER_PORT,
  PATH_RESOLVER_PORT,
} from '../../../ports/tokens';
import {
  reportSendDocumentError,
  type SendDocumentErrorContext,
} from './send-document-error.reporter';

/** Input normalizado após validação (execute só usa fluxo). */
export interface NormalizedSendDocumentInput {
  sourcePath: string;
  originalFilePath: string;
  params: SendDocumentParams;
  idDocumento?: string;
}

@Injectable()
export class SendDocumentUseCase {
  private readonly logContext = 'SendDocumentUseCase';

  constructor(
    @Inject(IILEX_API_PORT)
    private readonly iilexApi: IilexApiPort,
    @Inject(FILE_STORAGE_PORT)
    private readonly fileStorage: FileStoragePort,
    @Inject(PATH_RESOLVER_PORT)
    private readonly pathResolver: PathResolverPort,
    @Inject(LOGGER_PORT)
    private readonly logger: LoggerPort,
  ) {}

  /**
   * Valida o input e retorna objeto normalizado.
   * @throws EmptyFilePathError | InvalidSendDocumentInputError
   */
  validate(input: SendDocumentInput): NormalizedSendDocumentInput {
    if (!input?.filePath?.trim()) {
      throw new EmptyFilePathError();
    }
    if (input.params?.idprocesso == null || input.params.idprocesso === '') {
      throw new InvalidSendDocumentInputError('idprocesso e obrigatorio');
    }
    const sourcePath = this.pathResolver.resolve(input.filePath);
    return {
      sourcePath,
      originalFilePath: input.filePath,
      params: input.params,
      idDocumento: input.idDocumento,
    };
  }

  async execute(input: SendDocumentInput): Promise<SendDocumentResult> {
    const normalized = this.validate(input);
    let tempFilePath: string | undefined;

    try {
      const exists = await this.fileStorage.exists(normalized.sourcePath);
      if (!exists) {
        throw new FileNotFoundError(normalized.sourcePath);
      }

      tempFilePath = await this.fileStorage.copyToTemp(normalized.sourcePath, {
        prefix: 'doc_',
      });

      const stats = await this.fileStorage.stat(tempFilePath);
      if (stats.size === 0) {
        throw new EmptyFileError('Arquivo temporario esta vazio', tempFilePath);
      }

      const stream = this.fileStorage.createReadStream(tempFilePath);
      const result = await this.iilexApi.uploadDocumento(
        normalized.params,
        stream,
      );

      this.logger.log('Documento enviado com sucesso', this.logContext, [
        {
          operation: 'sendDocument',
          idprocesso: normalized.params.idprocesso,
          idhistorico: normalized.params.idhistorico,
        },
      ]);

      return result;
    } catch (error: unknown) {
      const ctx: SendDocumentErrorContext = {
        idprocesso: normalized.params.idprocesso,
        idDocumento: normalized.idDocumento,
        sourcePath: normalized.sourcePath,
        originalFilePath: normalized.originalFilePath,
        statusCode:
          error instanceof UploadFailedError ? error.statusCode : undefined,
      };
      reportSendDocumentError(error, ctx, this.logger);
      throw error;
    } finally {
      if (tempFilePath) {
        try {
          await this.fileStorage.deleteQuietly(tempFilePath);
        } catch (cleanupErr: unknown) {
          const cleanupMsg =
            cleanupErr instanceof Error
              ? cleanupErr.message
              : String(cleanupErr);
          this.logger.error(
            `Falha no cleanup do arquivo temporario: ${cleanupMsg}`,
            cleanupErr instanceof Error ? cleanupErr.stack : undefined,
            this.logContext,
            [
              {
                operation: 'sendDocument_cleanup_failed',
                tempFilePath,
              },
            ],
          );
        }
      }
    }
  }
}
