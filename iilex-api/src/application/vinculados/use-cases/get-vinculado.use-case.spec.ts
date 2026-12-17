import { Test, TestingModule } from '@nestjs/testing';
import { GetVinculadoUseCase } from './get-vinculado.use-case';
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

describe('GetVinculadoUseCase', () => {
  let useCase: GetVinculadoUseCase;
  let iilexProcesso: jest.Mocked<IilexProcessoPort>;
  let tribunalInfo: jest.Mocked<TribunalInfoPort>;
  let statusPort: jest.Mocked<ProcessoVinculadoStatusPort>;
  let capturePort: jest.Mocked<CaptureProcessPort>;
  let logger: jest.Mocked<LoggerPort>;

  const baseDocument = {
    N_PROCESSO: '1234567-89.2024.8.19.0205',
    PROCESSO_ORIGEM: '9876543-21.2024.8.19.0205',
    DATA_AJUIZAMENTO: '2024-01-15',
    CLASSE_PROCESSO: 'ClasseTeste',
  };

  beforeEach(async () => {
    iilexProcesso = {
      queryProcesso: jest.fn(),
      vincularProcessos: jest.fn(),
      getInfoByConfiguration: jest.fn(),
    };
    tribunalInfo = {
      getByNpu: jest.fn(),
    };
    statusPort = {
      updateStatus: jest.fn().mockResolvedValue(undefined),
    };
    capturePort = {
      enqueueCapture: jest.fn().mockResolvedValue(undefined),
    };
    logger = {
      log: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
      debug: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetVinculadoUseCase,
        { provide: IILEX_PROCESSO_PORT, useValue: iilexProcesso },
        { provide: TRIBUNAL_INFO_PORT, useValue: tribunalInfo },
        { provide: PROCESSO_VINCULADO_STATUS_PORT, useValue: statusPort },
        { provide: CAPTURE_PROCESS_PORT, useValue: capturePort },
        { provide: LOGGER_PORT, useValue: logger },
      ],
    }).compile();

    useCase = module.get<GetVinculadoUseCase>(GetVinculadoUseCase);
  });

  it('deve lançar VinculadoValidationError quando document.N_PROCESSO está ausente', async () => {
    await expect(
      useCase.execute({
        idManager: '1',
        document: {} as { N_PROCESSO: string },
      }),
    ).rejects.toThrow(VinculadoValidationError);
    await expect(
      useCase.execute({ idManager: '1', document: { N_PROCESSO: '' } }),
    ).rejects.toThrow(VinculadoValidationError);
    expect(iilexProcesso.queryProcesso).not.toHaveBeenCalled();
  });

  it('quando processo e origem existem: chama vincular e updateStatus("Concluído") e retorna estrutura existente', async () => {
    const processoIilex: QueryProcessoResult = {
      registros: { registro: [{ idregistro: 'id1' }] },
    };
    const processoOrigemIilex: QueryProcessoResult = {
      registros: { registro: [{ idregistro: 'id2' }] },
    };
    iilexProcesso.queryProcesso
      .mockResolvedValueOnce(processoIilex)
      .mockResolvedValueOnce(processoOrigemIilex);
    iilexProcesso.vincularProcessos.mockResolvedValue();

    const out = await useCase.execute({
      idManager: '1',
      document: baseDocument,
    });

    expect(iilexProcesso.vincularProcessos).toHaveBeenCalledTimes(1);
    expect(iilexProcesso.vincularProcessos).toHaveBeenCalledWith({
      idprocesso: 'id1',
      idvinculado: 'id2',
      idmodulovinculado: '1',
    });
    expect(statusPort.updateStatus).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'Concluído',
        processoOriginalId: baseDocument.N_PROCESSO,
        novoProcessoId: baseDocument.PROCESSO_ORIGEM,
      }),
    );
    expect(out.success).toBe(true);
    expect(out.message).toContain('vinculados com sucesso');
    expect(out.processo).toBe(baseDocument.N_PROCESSO);
    expect(out.processoOrigem).toBe(baseDocument.PROCESSO_ORIGEM);
    expect(out.idRegistroProcesso).toBe('id1');
    expect(out.idRegistroProcessoOrigem).toBe('id2');
    expect(out.resultadoCaptura).toBeNull();
  });

  it('quando processo encontrado sem idregistro: lança IntegrationIilexError', async () => {
    const processoIilex: QueryProcessoResult = {
      registros: { registro: [{}] },
    };
    const processoOrigemIilex: QueryProcessoResult = {
      registros: { registro: [{ idregistro: 'id2' }] },
    };
    iilexProcesso.queryProcesso
      .mockResolvedValueOnce(processoIilex)
      .mockResolvedValueOnce(processoOrigemIilex);

    const err = await useCase
      .execute({ idManager: '1', document: baseDocument })
      .catch((e) => e);
    expect(err).toBeInstanceOf(IntegrationIilexError);
    expect((err as Error).message).toMatch(/idregistro.*inválidos do Iilex/);
    expect(iilexProcesso.vincularProcessos).not.toHaveBeenCalled();
  });

  it('quando processo novo: chama tribunalInfo, capturePort.enqueueCapture e updateStatus("Em Captura")', async () => {
    iilexProcesso.queryProcesso.mockResolvedValue({
      registros: { registro: [] },
    });
    tribunalInfo.getByNpu.mockResolvedValue({
      ok: true,
      tribunal: 'TJRJ',
      portal: 'PJE',
      uf: 'RJ',
      isSegundaInstancia: false,
      temMultiplosPortais: false,
      portaisDisponiveis: ['PJE'],
      portalRecomendado: 'PJE',
    });

    const out = await useCase.execute({
      idManager: '1',
      document: baseDocument,
    });

    expect(tribunalInfo.getByNpu).toHaveBeenCalledWith(baseDocument.N_PROCESSO);
    expect(capturePort.enqueueCapture).toHaveBeenCalledTimes(1);
    expect(capturePort.enqueueCapture).toHaveBeenCalledWith(
      expect.objectContaining({
        nProcesso: baseDocument.N_PROCESSO,
        tribunal: 'TJRJ',
        portal: 'PJE',
        classeProcessual: baseDocument.CLASSE_PROCESSO,
        idTipoProc: 4,
      }),
    );
    expect(statusPort.updateStatus).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'Em Captura' }),
    );
    expect(out.success).toBe(true);
    expect(out.tribunal).toBe('TJRJ');
    expect(out.portal).toBe('PJE');
    expect(out.uf).toBe('RJ');
    expect(out.resultadoCaptura).toBeNull();
  });

  it('origem ausente: segue fluxo novo (não chama vincular)', async () => {
    iilexProcesso.queryProcesso.mockResolvedValue({
      registros: { registro: [] },
    });
    tribunalInfo.getByNpu.mockResolvedValue({
      ok: true,
      tribunal: 'TJRJ',
      portal: 'PJE',
      uf: 'RJ',
      temMultiplosPortais: false,
      portalRecomendado: 'PJE',
    });

    const docSemOrigem = { N_PROCESSO: baseDocument.N_PROCESSO };
    await useCase.execute({ idManager: '1', document: docSemOrigem });

    expect(iilexProcesso.vincularProcessos).not.toHaveBeenCalled();
    expect(capturePort.enqueueCapture).toHaveBeenCalled();
  });

  it('falha no updateStatus (port lança) não quebra o fluxo: updateStatusSafe captura e loga', async () => {
    const processoIilex: QueryProcessoResult = {
      registros: { registro: [{ idregistro: 'id1' }] },
    };
    const processoOrigemIilex: QueryProcessoResult = {
      registros: { registro: [{ idregistro: 'id2' }] },
    };
    iilexProcesso.queryProcesso
      .mockResolvedValueOnce(processoIilex)
      .mockResolvedValueOnce(processoOrigemIilex);
    iilexProcesso.vincularProcessos.mockResolvedValue();
    statusPort.updateStatus.mockRejectedValue(new Error('HTTP 500'));

    const out = await useCase.execute({
      idManager: '1',
      document: baseDocument,
    });

    expect(out.success).toBe(true);
    expect(out.message).toContain('vinculados com sucesso');
    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining('Erro ao atualizar status via StatusPort'),
      expect.any(String),
      expect.any(String),
      expect.any(Array),
    );
  });

  it('falha ao vincular no Iilex lança IntegrationIilexError', async () => {
    const processoIilex: QueryProcessoResult = {
      registros: { registro: [{ idregistro: 'id1' }] },
    };
    const processoOrigemIilex: QueryProcessoResult = {
      registros: { registro: [{ idregistro: 'id2' }] },
    };
    iilexProcesso.queryProcesso
      .mockResolvedValueOnce(processoIilex)
      .mockResolvedValueOnce(processoOrigemIilex);
    iilexProcesso.vincularProcessos.mockRejectedValue(new Error('Iilex error'));

    await expect(
      useCase.execute({ idManager: '1', document: baseDocument }),
    ).rejects.toThrow(IntegrationIilexError);
  });

  it('tribunal não contemplado lança TribunalNotContemplatedError', async () => {
    iilexProcesso.queryProcesso.mockResolvedValue({
      registros: { registro: [] },
    });
    tribunalInfo.getByNpu.mockResolvedValue({
      ok: false,
      message: 'Segunda instância',
    });

    await expect(
      useCase.execute({ idManager: '1', document: baseDocument }),
    ).rejects.toThrow(TribunalNotContemplatedError);
    expect(capturePort.enqueueCapture).not.toHaveBeenCalled();
  });
});
