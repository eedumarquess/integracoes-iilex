import { createAttachDocumentoRunner } from '../adapters/attach-documento-runner.adapter';
import { SendHistoricoUseCase } from './send-historico.use-case';
import { SendHistorico } from './send-historico';
import { IilexApiPort } from '../../core/ports/iilex-api.port';
import { FileStoragePort } from '../../core/ports/file-storage.port';
import { PathResolverPort } from '../../core/ports/path-resolver.port';
import { LoggerPort } from '../../core/ports/logger.port';
import { ProcessoErroPort } from '../../core/ports/processo-erro.port';
import { TipoAndamentoPort } from '../ports/tipo-andamento.port';
import { SendHistoricoConfigPort } from '../ports/send-historico-config.port';
import { MissingDescricaoError } from '../errors/missing-descricao.error';
import { EmptyFilePathError, FileNotFoundError } from '../../core/errors';

const HISTORICOS_PATH =
  '/api/public/v1/insert/modulo/Judicial/submodulo/historicos';

describe('SendHistoricoUseCase (handler)', () => {
  let iilexApi: jest.Mocked<IilexApiPort>;
  let fileStorage: jest.Mocked<FileStoragePort>;
  let pathResolver: jest.Mocked<PathResolverPort>;
  let logger: jest.Mocked<LoggerPort>;
  let processoErro: jest.Mocked<ProcessoErroPort>;
  let tipoAndamento: jest.Mocked<TipoAndamentoPort>;
  let config: jest.Mocked<SendHistoricoConfigPort>;
  let sendDocumentUseCase: { execute: jest.Mock };
  let handler: SendHistoricoUseCase;

  beforeEach(() => {
    iilexApi = { get: jest.fn(), post: jest.fn(), uploadDocumento: jest.fn() };
    fileStorage = {
      exists: jest.fn(),
      copyToTemp: jest.fn(),
      stat: jest.fn(),
      createReadStream: jest.fn(),
      deleteQuietly: jest.fn(),
    };
    pathResolver = { resolve: jest.fn() };
    logger = {
      log: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
      debug: jest.fn(),
      verbose: jest.fn(),
    };
    processoErro = { marcarErroIilex: jest.fn() };
    tipoAndamento = { findIdByDescricao: jest.fn() };
    config = {
      getHistoricosPath: jest.fn().mockReturnValue(HISTORICOS_PATH),
      getDefaultTipoArquivoId: jest.fn().mockReturnValue(2),
    };
    sendDocumentUseCase = { execute: jest.fn() };

    const sendHistorico = new SendHistorico(
      iilexApi,
      fileStorage,
      pathResolver,
      logger,
      processoErro,
      tipoAndamento,
      config,
      createAttachDocumentoRunner(sendDocumentUseCase as any),
    );
    handler = new SendHistoricoUseCase(sendHistorico);
  });

  it('marks processo erro when file is missing', async () => {
    pathResolver.resolve.mockReturnValue('/tmp/file.pdf');
    fileStorage.exists.mockResolvedValue(false);

    await expect(
      handler.execute(
        { idprocesso: 1, Descrição: 'Citação' },
        '/tmp/file.pdf',
        'doc-1',
      ),
    ).rejects.toThrow(FileNotFoundError);

    expect(processoErro.marcarErroIilex).toHaveBeenCalledWith('doc-1');
  });

  it('creates historico and calls sendDocument', async () => {
    pathResolver.resolve.mockReturnValue('/tmp/file.pdf');
    fileStorage.exists.mockResolvedValue(true);
    tipoAndamento.findIdByDescricao.mockResolvedValue('9');
    iilexApi.post.mockResolvedValue({ id: 10, data: 'ok' } as any);
    sendDocumentUseCase.execute.mockResolvedValue(undefined);

    const result = await handler.execute(
      { idprocesso: 1, Descrição: 'Citação', Histórico: null },
      '/tmp/file.pdf',
      'doc-1',
    );

    expect(tipoAndamento.findIdByDescricao).toHaveBeenCalledWith('Citação');
    expect(iilexApi.post).toHaveBeenCalledWith(
      HISTORICOS_PATH,
      undefined,
      expect.objectContaining({ Histórico: '9', Descrição: 'Citação' }),
    );
    expect(sendDocumentUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        filePath: '/tmp/file.pdf',
        idDocumento: 'doc-1',
        params: expect.objectContaining({
          idprocesso: 1,
          idhistorico: 10,
          Tipo_de_Arquivo: 2,
          Nome: 'INICIAL',
          Descrição: 'Citação',
        }),
      }),
    );
    expect(result).toEqual({ idHistorico: 10, idprocesso: 1 });
  });

  it('throws MissingDescricaoError when descricao is empty', async () => {
    pathResolver.resolve.mockReturnValue('/tmp/file.pdf');
    fileStorage.exists.mockResolvedValue(true);

    await expect(
      handler.execute({ idprocesso: 1 }, '/tmp/file.pdf'),
    ).rejects.toThrow(MissingDescricaoError);

    expect(iilexApi.post).not.toHaveBeenCalled();
  });

  it('throws EmptyFilePathError when filePath is empty', async () => {
    await expect(
      handler.execute({ idprocesso: 1, Descrição: 'Citação' }, ''),
    ).rejects.toThrow(EmptyFilePathError);

    expect(iilexApi.post).not.toHaveBeenCalled();
  });
});
