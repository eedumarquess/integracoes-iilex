import { SendDocumentUseCase } from './send-document.use-case';
import type { SendDocumentInput } from '../dto/send-document-input.dto';
import type { FileStoragePort } from '../../core/ports/file-storage.port';
import type { IilexApiPort } from '../../core/ports/iilex-api.port';
import type { LoggerPort } from '../../core/ports/logger.port';
import type { PathResolverPort } from '../../core/ports/path-resolver.port';
import {
  EmptyFileError,
  InvalidSendDocumentInputError,
  UploadFailedError,
} from '../errors';
import { EmptyFilePathError, FileNotFoundError } from '../../core/errors';

function makeInput(
  overrides: Partial<SendDocumentInput> = {},
): SendDocumentInput {
  return {
    filePath: '/tmp/doc.pdf',
    params: {
      idprocesso: 1,
      idhistorico: 10,
      Tipo_de_Arquivo: 2,
      Nome: 'INICIAL',
      Data: '2025-01-01',
      Descrição: 'Teste',
    },
    ...overrides,
  };
}

describe('SendDocumentUseCase', () => {
  let iilexApi: jest.Mocked<IilexApiPort>;
  let fileStorage: jest.Mocked<FileStoragePort>;
  let pathResolver: jest.Mocked<PathResolverPort>;
  let logger: jest.Mocked<LoggerPort>;
  let useCase: SendDocumentUseCase;

  beforeEach(() => {
    iilexApi = {
      get: jest.fn(),
      post: jest.fn(),
      uploadDocumento: jest.fn(),
    };
    fileStorage = {
      exists: jest.fn(),
      copyToTemp: jest.fn(),
      stat: jest.fn(),
      createReadStream: jest.fn(),
      deleteQuietly: jest.fn(),
    };
    pathResolver = { resolve: jest.fn((p: string) => p) };
    logger = {
      log: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
      debug: jest.fn(),
      verbose: jest.fn(),
    };

    useCase = new SendDocumentUseCase(
      iilexApi as any,
      fileStorage as any,
      pathResolver as any,
      logger as any,
    );
  });

  it('throws EmptyFilePathError when filePath is empty', async () => {
    await expect(useCase.execute(makeInput({ filePath: '' }))).rejects.toThrow(
      EmptyFilePathError,
    );
    await expect(
      useCase.execute(makeInput({ filePath: '   ' })),
    ).rejects.toThrow(EmptyFilePathError);
    expect(iilexApi.uploadDocumento).not.toHaveBeenCalled();
  });

  it('throws InvalidSendDocumentInputError when idprocesso is missing', async () => {
    await expect(
      useCase.execute(
        makeInput({ params: { ...makeInput().params, idprocesso: '' as any } }),
      ),
    ).rejects.toThrow(InvalidSendDocumentInputError);
    await expect(
      useCase.execute(
        makeInput({
          params: { ...makeInput().params, idprocesso: undefined as any },
        }),
      ),
    ).rejects.toThrow(InvalidSendDocumentInputError);
    expect(iilexApi.uploadDocumento).not.toHaveBeenCalled();
  });

  it('throws FileNotFoundError when file does not exist', async () => {
    pathResolver.resolve.mockReturnValue('/resolved/path.pdf');
    fileStorage.exists.mockResolvedValue(false);

    await expect(useCase.execute(makeInput())).rejects.toThrow(
      FileNotFoundError,
    );

    expect(fileStorage.copyToTemp).not.toHaveBeenCalled();
    expect(iilexApi.uploadDocumento).not.toHaveBeenCalled();
  });

  it('throws EmptyFileError when temp file has size 0', async () => {
    pathResolver.resolve.mockReturnValue('/resolved/path.pdf');
    fileStorage.exists.mockResolvedValue(true);
    fileStorage.copyToTemp.mockResolvedValue('/tmp/doc_abc.pdf');
    fileStorage.stat.mockResolvedValue({ size: 0 });

    await expect(useCase.execute(makeInput())).rejects.toThrow(EmptyFileError);

    expect(iilexApi.uploadDocumento).not.toHaveBeenCalled();
    expect(fileStorage.deleteQuietly).toHaveBeenCalledWith('/tmp/doc_abc.pdf');
  });

  it('calls uploadDocumento and returns result', async () => {
    const stream = { on: jest.fn() };
    pathResolver.resolve.mockReturnValue('/resolved/path.pdf');
    fileStorage.exists.mockResolvedValue(true);
    fileStorage.copyToTemp.mockResolvedValue('/tmp/doc_xyz.pdf');
    fileStorage.stat.mockResolvedValue({ size: 1024 });
    fileStorage.createReadStream.mockReturnValue(stream as any);
    fileStorage.deleteQuietly.mockResolvedValue(undefined);
    const apiResult = { id: 99, data: 'ok' };
    iilexApi.uploadDocumento.mockResolvedValue(apiResult as any);

    const input = makeInput();
    const result = await useCase.execute(input);

    expect(result).toEqual(apiResult);
    expect(iilexApi.uploadDocumento).toHaveBeenCalledWith(input.params, stream);
    expect(fileStorage.deleteQuietly).toHaveBeenCalledWith('/tmp/doc_xyz.pdf');
  });

  it('rethrows UploadFailedError from adapter', async () => {
    pathResolver.resolve.mockReturnValue('/resolved/path.pdf');
    fileStorage.exists.mockResolvedValue(true);
    fileStorage.copyToTemp.mockResolvedValue('/tmp/doc_xyz.pdf');
    fileStorage.stat.mockResolvedValue({ size: 1024 });
    fileStorage.createReadStream.mockReturnValue({ on: jest.fn() } as any);
    fileStorage.deleteQuietly.mockResolvedValue(undefined);
    const uploadError = new UploadFailedError(
      'HTTP 400',
      new Error('bad request'),
      400,
    );
    iilexApi.uploadDocumento.mockRejectedValue(uploadError);

    await expect(useCase.execute(makeInput())).rejects.toThrow(
      UploadFailedError,
    );

    expect(fileStorage.deleteQuietly).toHaveBeenCalled();
  });

  it('on cleanup failure rethrows original error', async () => {
    pathResolver.resolve.mockReturnValue('/resolved/path.pdf');
    fileStorage.exists.mockResolvedValue(true);
    fileStorage.copyToTemp.mockResolvedValue('/tmp/doc_xyz.pdf');
    fileStorage.stat.mockResolvedValue({ size: 1024 });
    fileStorage.createReadStream.mockReturnValue({ on: jest.fn() } as any);
    iilexApi.uploadDocumento.mockRejectedValue(new Error('upload failed'));
    fileStorage.deleteQuietly.mockRejectedValue(new Error('cleanup failed'));

    await expect(useCase.execute(makeInput())).rejects.toThrow('upload failed');

    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining('cleanup'),
      expect.any(String),
      'SendDocumentUseCase',
      expect.any(Array),
    );
  });
});
