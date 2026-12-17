import { ProcessarCitacaoUseCase } from './processar-citacao.use-case';
import type { IilexCitacaoPort } from '../ports/iilex-citacao.port';
import type { CaptureQueuePort } from '../ports/capture-queue.port';
import type { ProcessStatusPort } from '../ports/process-status.port';
import type { CitacaoPathResolverPort } from '../ports/citacao-path-resolver.port';
import type { TribunalResolverPort } from '../ports/tribunal-resolver.port';
import type { CitacaoConfigPort } from '../ports/citacao-config.port';
import type { CitacaoLoggerPort } from '../ports/logger.port';
import type { FileStoragePort } from '../../iilex/core/ports/file-storage.port';
import { MissingNpuError } from '../../../domain/citacao/errors/missing-npu.error';
import { TribunalNotSupportedError } from '../errors/tribunal-not-supported.error';
import type { TribunalInfo } from '../../../domain/citacao/tribunal-info';
import type { ProcessarCitacaoInput } from '../dtos/processar-citacao.input';

const mockLogger: CitacaoLoggerPort = {
  log: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
};

function createUseCase(
  overrides: {
    iilex?: Partial<IilexCitacaoPort>;
    captureQueue?: Partial<CaptureQueuePort>;
    processStatus?: Partial<ProcessStatusPort>;
    fileStorage?: Partial<FileStoragePort>;
    pathResolver?: Partial<CitacaoPathResolverPort>;
    tribunalResolver?: Partial<TribunalResolverPort>;
    config?: Partial<CitacaoConfigPort>;
  } = {},
): ProcessarCitacaoUseCase {
  const iilex: IilexCitacaoPort = {
    queryProcessByNpu: jest.fn(),
    updateProcess: jest.fn(),
    sendHistorico: jest.fn(),
    getIdTabAux1ByFormaRecebimento: jest.fn().mockResolvedValue(''),
    ...overrides.iilex,
  };
  const captureQueue: CaptureQueuePort = {
    enqueueCapture: jest.fn().mockResolvedValue(undefined),
    ...overrides.captureQueue,
  };
  const processStatus: ProcessStatusPort = {
    updateStatus: jest.fn().mockResolvedValue(undefined),
    ...overrides.processStatus,
  };
  const fileStorage: FileStoragePort = {
    exists: jest.fn(),
    copyToTemp: jest.fn(),
    stat: jest.fn(),
    createReadStream: jest.fn(),
    deleteQuietly: jest.fn(),
    ...overrides.fileStorage,
  };
  const pathResolver: CitacaoPathResolverPort = {
    resolveSourcePath: jest.fn((p: string) => p),
    ...overrides.pathResolver,
  };
  const tribunalResolver: TribunalResolverPort = {
    resolveByNpu: jest.fn(),
    ...overrides.tribunalResolver,
  };
  const config: CitacaoConfigPort = {
    isCitacaoModuleEnabled: jest.fn().mockReturnValue(true),
    getRuntime: jest.fn().mockReturnValue({ env: 'development' }),
    getAcmeOrchestratorUrl: jest.fn().mockReturnValue('http://orchestrator'),
    ...overrides.config,
  };

  return new ProcessarCitacaoUseCase(
    iilex,
    captureQueue,
    processStatus,
    fileStorage,
    pathResolver,
    tribunalResolver,
    config,
    mockLogger,
  );
}

const tribunalInfoOk: TribunalInfo = {
  tribunal: 'TJSP',
  portal: 'ESAJ',
  uf: '8.26',
  isSegundaInstancia: false,
  temMultiplosPortais: false,
  portaisDisponiveis: ['ESAJ'],
  portalRecomendado: 'ESAJ',
};

const inputBase: ProcessarCitacaoInput = {
  idManager: 'manager-1',
  document: {
    N_PROCESSO: '1234567-89.2024.8.26.0100',
    FORMA_RECEBIMENTO: 'PADRAO',
    CLASSE_PROCESSO: 'Civel',
    DATA_AJUIZAMENTO: '2024-01-15',
  },
};

describe('ProcessarCitacaoUseCase', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('validação de NPU (assertNpu)', () => {
    it('deve lançar MissingNpuError quando N_PROCESSO está vazio', async () => {
      const useCase = createUseCase();
      const input: ProcessarCitacaoInput = {
        ...inputBase,
        document: { ...inputBase.document, N_PROCESSO: '' },
      };

      await expect(useCase.execute(input)).rejects.toThrow(MissingNpuError);
    });

    it('deve lançar MissingNpuError quando N_PROCESSO é undefined', async () => {
      const useCase = createUseCase();
      const input: ProcessarCitacaoInput = {
        ...inputBase,
        document: { ...inputBase.document, N_PROCESSO: undefined as any },
      };

      await expect(useCase.execute(input)).rejects.toThrow(MissingNpuError);
    });

    it('deve retornar npu trimado quando N_PROCESSO tem espaços', async () => {
      const queryProcessByNpu = jest.fn().mockResolvedValue({ exists: false });
      const useCase = createUseCase({
        iilex: { queryProcessByNpu },
        tribunalResolver: {
          resolveByNpu: jest.fn().mockReturnValue(tribunalInfoOk),
        },
      });
      const input: ProcessarCitacaoInput = {
        ...inputBase,
        document: {
          ...inputBase.document,
          N_PROCESSO: '  1234567-89.2024.8.26.0100  ',
        },
      };

      await useCase.execute(input);

      expect(queryProcessByNpu).toHaveBeenCalledWith(
        '1234567-89.2024.8.26.0100',
      );
    });
  });

  describe('processo existente no Iilex', () => {
    it('deve atualizar processo, NÃO enviar histórico quando PATH vazio, atualizar status Concluído', async () => {
      const updateProcess = jest.fn().mockResolvedValue(undefined);
      const sendHistorico = jest.fn();
      const updateStatus = jest.fn().mockResolvedValue(undefined);
      const useCase = createUseCase({
        iilex: {
          queryProcessByNpu: jest.fn().mockResolvedValue({
            exists: true,
            idProcesso: '999',
          }),
          getIdTabAux1ByFormaRecebimento: jest.fn().mockResolvedValue('1'),
          updateProcess,
          sendHistorico,
        },
        processStatus: { updateStatus },
      });

      const input: ProcessarCitacaoInput = {
        ...inputBase,
        document: { ...inputBase.document, PATH: '' },
      };

      const result = await useCase.execute(input);

      expect(updateProcess).toHaveBeenCalledWith(
        input.document.N_PROCESSO,
        expect.objectContaining({
          data12: expect.any(String),
          idtabaux1: '1',
        }),
      );
      expect(sendHistorico).not.toHaveBeenCalled();
      expect(updateStatus).toHaveBeenCalledWith(
        expect.objectContaining({
          processoId: input.document.N_PROCESSO,
          status: 'Concluído',
        }),
      );
      expect(result.success).toBe(true);
      expect(result.message).toContain(
        'histórico não foi criado (arquivo não disponível)',
      );
      expect(result.processo).toBe(input.document.N_PROCESSO);
      expect(result.tribunal).toBe('N/A');
    });

    it('deve atualizar processo, NÃO enviar histórico quando arquivo não existe, atualizar status Concluído', async () => {
      const updateProcess = jest.fn().mockResolvedValue(undefined);
      const sendHistorico = jest.fn();
      const updateStatus = jest.fn().mockResolvedValue(undefined);
      const resolveSourcePath = jest.fn((p: string) => `/resolved/${p}`);
      const useCase = createUseCase({
        iilex: {
          queryProcessByNpu: jest.fn().mockResolvedValue({
            exists: true,
            idProcesso: '999',
          }),
          getIdTabAux1ByFormaRecebimento: jest.fn().mockResolvedValue('1'),
          updateProcess,
          sendHistorico,
        },
        processStatus: { updateStatus },
        fileStorage: { exists: jest.fn().mockResolvedValue(false) } as any,
        pathResolver: { resolveSourcePath },
      });

      const input: ProcessarCitacaoInput = {
        ...inputBase,
        document: { ...inputBase.document, PATH: '/some/path/doc.pdf' },
      };

      const result = await useCase.execute(input);

      expect(resolveSourcePath).toHaveBeenCalledWith(
        '/some/path/doc.pdf',
        'development',
      );
      expect(updateProcess).toHaveBeenCalled();
      expect(sendHistorico).not.toHaveBeenCalled();
      expect(updateStatus).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'Concluído' }),
      );
      expect(result.message).toContain('arquivo não encontrado');
    });

    it('deve validar path, enviar histórico com sourcePath (mesmo caminho validado no FS)', async () => {
      const updateProcess = jest.fn().mockResolvedValue(undefined);
      const sendHistorico = jest.fn().mockResolvedValue(undefined);
      const updateStatus = jest.fn().mockResolvedValue(undefined);
      const resolvedPath = '/FileServer/CARGA/CARGA_MANEGER/path/doc.pdf';
      const resolveSourcePath = jest.fn(() => resolvedPath);
      const useCase = createUseCase({
        iilex: {
          queryProcessByNpu: jest.fn().mockResolvedValue({
            exists: true,
            idProcesso: '999',
          }),
          getIdTabAux1ByFormaRecebimento: jest.fn().mockResolvedValue('1'),
          updateProcess,
          sendHistorico,
        },
        processStatus: { updateStatus },
        fileStorage: { exists: jest.fn().mockResolvedValue(true) } as any,
        pathResolver: { resolveSourcePath },
        config: {
          getRuntime: jest.fn().mockReturnValue({ env: 'development' }),
        },
      });

      const input: ProcessarCitacaoInput = {
        ...inputBase,
        document: {
          ...inputBase.document,
          PATH: '/FILESERVER/foo/path/doc.pdf',
          DATA_CITACAO: '15/01/2024',
        },
      };

      const result = await useCase.execute(input);

      expect(updateProcess).toHaveBeenCalled();
      expect(resolveSourcePath).toHaveBeenCalledWith(
        '/FILESERVER/foo/path/doc.pdf',
        'development',
      );
      expect(sendHistorico).toHaveBeenCalledTimes(1);
      const [historicoInput, sourcePath] = sendHistorico.mock.calls[0];
      expect(sourcePath).toBe(resolvedPath);
      expect(historicoInput).toMatchObject({
        Descrição: 'Citação',
        idprocesso: '999',
        tipoArquivoId: 2,
        Usuário_cadastro: '41',
      });
      expect(historicoInput.Data_do_histórico).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(updateStatus).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'Concluído' }),
      );
      expect(result.success).toBe(true);
      expect(result.message).toContain('atualizado com sucesso');
    });

    it('deve usar tipoArquivoId 5 e Usuário_cadastro 51 quando getRuntime().env é production', async () => {
      const sendHistorico = jest.fn().mockResolvedValue(undefined);
      const useCase = createUseCase({
        iilex: {
          queryProcessByNpu: jest.fn().mockResolvedValue({
            exists: true,
            idProcesso: '999',
          }),
          getIdTabAux1ByFormaRecebimento: jest.fn().mockResolvedValue('1'),
          updateProcess: jest.fn().mockResolvedValue(undefined),
          sendHistorico,
        },
        fileStorage: { exists: jest.fn().mockResolvedValue(true) } as any,
        pathResolver: { resolveSourcePath: jest.fn((p: string) => p) },
        config: {
          getRuntime: jest.fn().mockReturnValue({ env: 'production' }),
        },
      });

      const input: ProcessarCitacaoInput = {
        ...inputBase,
        document: { ...inputBase.document, PATH: '/path/doc.pdf' },
      };

      await useCase.execute(input);

      const [historicoInput] = sendHistorico.mock.calls[0];
      expect(historicoInput.tipoArquivoId).toBe(5);
      expect(historicoInput.Usuário_cadastro).toBe('51');
    });
  });

  describe('processo novo (não existe no Iilex)', () => {
    it('deve lançar TribunalNotSupportedError quando tribunal resolver retorna null', async () => {
      const useCase = createUseCase({
        iilex: {
          queryProcessByNpu: jest.fn().mockResolvedValue({ exists: false }),
        },
        tribunalResolver: { resolveByNpu: jest.fn().mockReturnValue(null) },
      });

      await expect(useCase.execute(inputBase)).rejects.toThrow(
        TribunalNotSupportedError,
      );
    });

    it('deve enfileirar captura, atualizar status Em Captura e retornar tribunal/portal/uf', async () => {
      const enqueueCapture = jest.fn().mockResolvedValue({ id: 1 });
      const updateStatus = jest.fn().mockResolvedValue(undefined);
      const useCase = createUseCase({
        iilex: {
          queryProcessByNpu: jest.fn().mockResolvedValue({ exists: false }),
        },
        tribunalResolver: {
          resolveByNpu: jest.fn().mockReturnValue(tribunalInfoOk),
        },
        captureQueue: { enqueueCapture },
        processStatus: { updateStatus },
      });

      const input: ProcessarCitacaoInput = {
        ...inputBase,
        document: {
          ...inputBase.document,
          CLASSE_PROCESSO: 'Civel',
          DATA_AJUIZAMENTO: '2024-01-15',
        },
      };

      const result = await useCase.execute(input);

      expect(enqueueCapture).toHaveBeenCalledWith(
        expect.objectContaining({
          npu: input.document.N_PROCESSO,
          tribunal: 'TJSP',
          portal: 'ESAJ',
          classeProcessual: 'Civel',
          idTipoProc: 4,
        }),
      );
      expect(updateStatus).toHaveBeenCalledWith(
        expect.objectContaining({
          processoId: input.document.N_PROCESSO,
          status: 'Em Captura',
        }),
      );
      expect(result.success).toBe(true);
      expect(result.tribunal).toBe('TJSP');
      expect(result.portal).toBe('ESAJ');
      expect(result.uf).toBe('8.26');
      expect(result.tribunalInfo.temMultiplosPortais).toBe(false);
      expect(result.message).toContain('fila de captura');
    });

    it('deve usar portal TODOS quando temMultiplosPortais é true', async () => {
      const enqueueCapture = jest.fn().mockResolvedValue(undefined);
      const tribunalMultiplos: TribunalInfo = {
        ...tribunalInfoOk,
        temMultiplosPortais: true,
        portaisDisponiveis: ['ESAJ', 'PJE'],
        portalRecomendado: 'TODOS',
      };
      const useCase = createUseCase({
        iilex: {
          queryProcessByNpu: jest.fn().mockResolvedValue({ exists: false }),
        },
        tribunalResolver: {
          resolveByNpu: jest.fn().mockReturnValue(tribunalMultiplos),
        },
        captureQueue: { enqueueCapture },
      });

      const result = await useCase.execute(inputBase);

      expect(enqueueCapture).toHaveBeenCalledWith(
        expect.objectContaining({ portal: 'TODOS' }),
      );
      expect(result.portal).toBe('TODOS');
    });
  });

  describe('módulo citação desabilitado', () => {
    it('não deve chamar updateStatus quando isCitacaoModuleEnabled retorna false', async () => {
      const updateStatus = jest.fn().mockResolvedValue(undefined);
      const useCase = createUseCase({
        iilex: {
          queryProcessByNpu: jest.fn().mockResolvedValue({
            exists: true,
            idProcesso: '999',
          }),
          getIdTabAux1ByFormaRecebimento: jest.fn().mockResolvedValue('1'),
          updateProcess: jest.fn().mockResolvedValue(undefined),
        },
        processStatus: { updateStatus },
        config: {
          isCitacaoModuleEnabled: jest.fn().mockReturnValue(false),
          getRuntime: jest.fn().mockReturnValue({ env: 'development' }),
          getAcmeOrchestratorUrl: jest
            .fn()
            .mockReturnValue('http://orchestrator'),
        },
      });

      const input: ProcessarCitacaoInput = {
        ...inputBase,
        document: { ...inputBase.document, PATH: '' },
      };

      await useCase.execute(input);

      expect(updateStatus).not.toHaveBeenCalled();
    });
  });
});
