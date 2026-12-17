import { Status } from '../../../domain/enums/status';
import { SendDocumentToIilexUseCase } from './send-document-to-iilex.use-case';
import {
  DocumentNotFoundError,
  DocumentParseError,
  DocumentValidationError,
  ProcessAlreadyExistsError,
} from '../errors';

jest.mock('../../../infrastructure/acme/processo.adapter', () => ({
  ProcessoAdapter: {
    adapter: jest.fn(() => ({
      texto1: '0000001-11.2024.8.26.0001',
      Historico: {},
    })),
  },
}));

jest.mock(
  '../../../infrastructure/acme/factories/partesprocessuais.factory',
  () => ({
    PartesProcessuaisFactory: {
      adapter: jest.fn(() => ({ idprocesso: '', partes: [] })),
    },
  }),
);

jest.mock('../../../infrastructure/acme/factories/pedidos.factory', () => ({
  PedidosFactory: {
    adapter: jest.fn(() => ({ pedidos: [] })),
  },
}));

describe('SendDocumentToIilexUseCase', () => {
  const JUSTICA_FIELD = 'JUSTI\u00c7A';

  const baseDocumentJudicial = {
    N_PROCESSO: '0000001-11.2024.8.26.0001',
    UF: 'SP',
    COMARCA: 'SAO PAULO',
    FASE_PROCESSUAL: 'CONHECIMENTO',
    [JUSTICA_FIELD]: 'ESTADUAL',
    TIPORITOACAO: 'PROCEDIMENTO COMUM',
    DATA_AJUIZAMENTO: '2024-01-01',
    VALOR_CAUSA: '1000',
    REUPRINCIPAL: 'REU TESTE',
    TIPO_DOCUMENTO: 'INICIAL',
    PATH: '/tmp/doc.pdf',
  };

  const makeCapturedDocument = (overrides?: Record<string, unknown>) => ({
    idDocumento: 1,
    processoJudicial: JSON.stringify({ ...baseDocumentJudicial, ...overrides }),
    partesProcessuais: JSON.stringify({}),
  });

  const build = () => {
    const deps = {
      getInfoCapturedDocuments: { execute: jest.fn() },
      createDocumentStatus: { execute: jest.fn() },
      updateDocumentStatus: { execute: jest.fn() },
      getDocumentStatus: { execute: jest.fn() },
      updateStatusToErroNumeroProcesso: { execute: jest.fn() },
      updateStatusToProcessoJaCadastrado: { execute: jest.fn() },
      sendPastaIILEXToManager: { execute: jest.fn() },
      sendDocumentToEsteiraEnviados: { execute: jest.fn() },
      getLockedProcesses: { execute: jest.fn() },
      cadastroParties: { registerParties: jest.fn() },
      iilex: {
        verificarExistenciaProcesso: jest.fn(),
        insertInModule: jest.fn(),
        sendHistorico: jest.fn(),
        sendPartesProcessuais: jest.fn(),
        getInfoByConfiguration: jest.fn(),
        queryModulesAndSubmodules: jest.fn(),
        queryFieldsAndSettings: jest.fn(),
        vincularPedidoComProcesso: jest.fn(),
      },
      citacao: { processarCitacao: jest.fn() },
      vinculado: { processarVinculado: jest.fn() },
      agenda: { sendAgendaAutomatization: jest.fn() },
      config: { get: jest.fn() },
      lock: {
        acquireLock: jest.fn(),
        releaseLock: jest.fn(),
        isLocked: jest.fn(),
      },
      logger: {
        log: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        debug: jest.fn(),
      },
    };

    const useCase = new SendDocumentToIilexUseCase(
      deps.getInfoCapturedDocuments as any,
      deps.createDocumentStatus as any,
      deps.updateDocumentStatus as any,
      deps.getDocumentStatus as any,
      deps.updateStatusToErroNumeroProcesso as any,
      deps.updateStatusToProcessoJaCadastrado as any,
      deps.sendPastaIILEXToManager as any,
      deps.sendDocumentToEsteiraEnviados as any,
      deps.getLockedProcesses as any,
      deps.cadastroParties as any,
      deps.iilex as any,
      deps.citacao as any,
      deps.vinculado as any,
      deps.agenda as any,
      deps.config as any,
      deps.lock as any,
      deps.logger as any,
    );

    return { useCase, deps };
  };

  it('deve lan�ar DocumentNotFoundError quando documento nao existe', async () => {
    const { useCase, deps } = build();
    deps.getInfoCapturedDocuments.execute.mockResolvedValue([]);

    await expect(useCase.execute({ idDocumento: '1' })).rejects.toBeInstanceOf(
      DocumentNotFoundError,
    );
  });

  it('deve lan�ar DocumentParseError quando JSON invalido', async () => {
    const { useCase, deps } = build();
    deps.getInfoCapturedDocuments.execute.mockResolvedValue([
      { idDocumento: 1, processoJudicial: '{', partesProcessuais: '{}' },
    ]);

    await expect(useCase.execute({ idDocumento: '1' })).rejects.toBeInstanceOf(
      DocumentParseError,
    );
  });

  it('deve lan�ar DocumentValidationError quando campos obrigatorios faltam', async () => {
    const { useCase, deps } = build();
    deps.getInfoCapturedDocuments.execute.mockResolvedValue([
      makeCapturedDocument({ UF: '' }),
    ]);

    await expect(useCase.execute({ idDocumento: '1' })).rejects.toBeInstanceOf(
      DocumentValidationError,
    );
  });

  it('deve interromper fluxo para citacao simples', async () => {
    const { useCase, deps } = build();

    deps.config.get.mockImplementation((key: string) => {
      if (key === 'system.citacao') return true;
      return 'development';
    });

    deps.getInfoCapturedDocuments.execute.mockResolvedValue([
      makeCapturedDocument({
        TIPO_DOCUMENTO: 'CITA\u00c7\u00c3O/INTIMA\u00c7\u00c3O',
      }),
    ]);

    const result = await useCase.execute({ idDocumento: '1' });

    expect(deps.citacao.processarCitacao).toHaveBeenCalled();
    expect(result).toEqual({
      message: 'Documento processado como citacao especial',
      npu: '0000001-11.2024.8.26.0001',
    });
  });

  it('deve lan�ar ProcessAlreadyExistsError quando processo ja existe', async () => {
    const { useCase, deps } = build();

    deps.config.get.mockImplementation((key: string) => {
      if (key === 'system.citacao') return false;
      return 'development';
    });

    deps.getInfoCapturedDocuments.execute.mockResolvedValue([
      makeCapturedDocument(),
    ]);
    deps.lock.acquireLock.mockResolvedValue(true);
    deps.getDocumentStatus.execute.mockResolvedValue(null);
    deps.iilex.verificarExistenciaProcesso.mockResolvedValue(true);

    await expect(useCase.execute({ idDocumento: '1' })).rejects.toBeInstanceOf(
      ProcessAlreadyExistsError,
    );

    expect(deps.lock.releaseLock).toHaveBeenCalled();
  });

  it('deve executar fluxo completo no caminho feliz', async () => {
    const { useCase, deps } = build();

    deps.config.get.mockImplementation((key: string) => {
      if (key === 'system.citacao') return false;
      if (key === 'USE_PEDIDOS_MODULE') return false;
      return 'development';
    });

    deps.getInfoCapturedDocuments.execute.mockResolvedValue([
      makeCapturedDocument(),
    ]);
    deps.lock.acquireLock.mockResolvedValue(true);
    deps.lock.releaseLock.mockResolvedValue(undefined);
    deps.getDocumentStatus.execute.mockResolvedValue(null);
    deps.iilex.verificarExistenciaProcesso.mockResolvedValue(false);
    deps.cadastroParties.registerParties.mockResolvedValue({
      autor: ['1'],
      reu: ['2'],
      advogado: ['3'],
    });
    deps.iilex.getInfoByConfiguration.mockResolvedValue({
      found: false,
      value: 'x',
    });
    deps.iilex.insertInModule.mockResolvedValue({ id: 999, sucesso: true });
    deps.iilex.sendHistorico.mockResolvedValue(undefined);
    deps.iilex.sendPartesProcessuais.mockResolvedValue(undefined);
    deps.agenda.sendAgendaAutomatization.mockResolvedValue(undefined);

    const result = await useCase.execute({ idDocumento: '1' });

    expect(result.idExterno).toBe(999);
    expect(deps.updateDocumentStatus.execute).toHaveBeenCalledWith(
      '0000001-11.2024.8.26.0001',
      Status.CONCLUIDO,
    );
    expect(deps.lock.releaseLock).toHaveBeenCalled();
  });

  it('deve limpar lock orfao', async () => {
    const { useCase, deps } = build();

    deps.getLockedProcesses.execute.mockResolvedValue([
      { npu: '0000001-11.2024.8.26.0001' },
    ]);
    deps.lock.isLocked.mockResolvedValue(false);

    await useCase.cleanupOrphanedLocks();

    expect(deps.updateDocumentStatus.execute).toHaveBeenCalledWith(
      '0000001-11.2024.8.26.0001',
      Status.ERRO,
    );
  });
});
