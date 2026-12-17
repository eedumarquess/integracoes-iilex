import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CadastroService } from '../cadastro.service';
import { CadastrarPessoaUseCase } from '../../../application/cadastro/use-cases/cadastrar-pessoa.use-case';
import { CadastrarAdvogadoUseCase } from '../../../application/cadastro/use-cases/cadastrar-advogado.use-case';
import { DatabaseLoggerService } from '../../../infrastructure/logging/databaseLogger.service';
import { ProcessoJudicial } from '../../../domain/processo/processo.interface';
import { mockProcessoJudicial } from '../../acme/tests/fixtures/testsMocks.interface';
import {
  InvalidInputError,
  InvalidParteTypeError,
  InvalidProcessDataError,
  LawyerRegistrationFailedError,
  MissingUFError,
  NoValidLawyersError,
} from '../../../application/cadastro/errors';

describe('CadastroService', () => {
  let service: CadastroService;
  let cadastrarPessoaUseCase: CadastrarPessoaUseCase;
  let cadastrarAdvogadoUseCase: CadastrarAdvogadoUseCase;
  let logger: DatabaseLoggerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CadastroService,
        {
          provide: CadastrarPessoaUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: CadastrarAdvogadoUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: DatabaseLoggerService,
          useValue: {
            setContext: jest.fn(),
            log: jest.fn(),
            error: jest.fn(),
            debug: jest.fn(),
            warn: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CadastroService>(CadastroService);
    cadastrarPessoaUseCase = module.get<CadastrarPessoaUseCase>(
      CadastrarPessoaUseCase,
    );
    cadastrarAdvogadoUseCase = module.get<CadastrarAdvogadoUseCase>(
      CadastrarAdvogadoUseCase,
    );
    logger = module.get<DatabaseLoggerService>(DatabaseLoggerService);
  });

  it('deve estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('cadastrarPessoa', () => {
    const mockProcesso: ProcessoJudicial = {
      ...mockProcessoJudicial,
      AUTOR: 'Joao Silva',
      CPF_CNPJ: '12345678901',
      REU_PRINCIPAL: 'Maria Santos',
      CPFCNPJREU: '98765432101',
      N_PROCESSO: '0000004-44.2024.8.10.0001',
      JUSTIÇA: 'ESTADUAL',
    };

    it('deve delegar para o use case', async () => {
      (cadastrarPessoaUseCase.execute as jest.Mock).mockResolvedValue(['123']);

      const result = await service.cadastrarPessoa(mockProcesso, 'autor');

      expect(result).toEqual(['123']);
      expect(cadastrarPessoaUseCase.execute).toHaveBeenCalledWith(
        mockProcesso,
        'autor',
      );
    });

    it('deve logar erro e propagar falha', async () => {
      (cadastrarPessoaUseCase.execute as jest.Mock).mockRejectedValue(
        new Error('falha'),
      );

      await expect(
        service.cadastrarPessoa(mockProcesso, 'autor'),
      ).rejects.toThrow('Falha ao processar cadastro: falha');

      expect(logger.error).toHaveBeenCalled();
    });

    it('deve mapear InvalidInputError para BadRequestException', async () => {
      (cadastrarPessoaUseCase.execute as jest.Mock).mockRejectedValue(
        new InvalidInputError('Nome é obrigatório para o cadastro'),
      );

      await expect(
        service.cadastrarPessoa(mockProcesso, 'autor'),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.cadastrarPessoa(mockProcesso, 'autor'),
      ).rejects.toThrow('Nome é obrigatório para o cadastro');
    });

    it('deve mapear InvalidParteTypeError para BadRequestException', async () => {
      (cadastrarPessoaUseCase.execute as jest.Mock).mockRejectedValue(
        new InvalidParteTypeError('outro'),
      );

      await expect(
        service.cadastrarPessoa(mockProcesso, 'outro'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('cadastrarAdvogado', () => {
    it('deve delegar para o use case', async () => {
      (cadastrarAdvogadoUseCase.execute as jest.Mock).mockResolvedValue([
        '789',
      ]);

      const result = await service.cadastrarAdvogado(
        'ESTADUAL',
        { ADVOGADO_PARTE_ADVERSA: 'Advogado 1', NUMERO_OAB: '123' },
        'SP',
        'Escritorio 1',
      );

      expect(result).toEqual(['789']);
      expect(cadastrarAdvogadoUseCase.execute).toHaveBeenCalledWith(
        'ESTADUAL',
        { ADVOGADO_PARTE_ADVERSA: 'Advogado 1', NUMERO_OAB: '123' },
        'SP',
        'Escritorio 1',
      );
    });

    it('deve mapear InvalidProcessDataError para BadRequestException', async () => {
      const msg =
        'Dados do processo incompletos: ADVOGADO_PARTE_ADVERSA/NUMERO_OAB';
      (cadastrarAdvogadoUseCase.execute as jest.Mock).mockRejectedValue(
        new InvalidProcessDataError('ADVOGADO_PARTE_ADVERSA/NUMERO_OAB'),
      );

      await expect(
        service.cadastrarAdvogado('ESTADUAL', {}, 'SP', undefined),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.cadastrarAdvogado('ESTADUAL', {}, 'SP', undefined),
      ).rejects.toThrow(msg);
    });

    it('deve mapear MissingUFError para BadRequestException', async () => {
      (cadastrarAdvogadoUseCase.execute as jest.Mock).mockRejectedValue(
        new MissingUFError(),
      );

      await expect(
        service.cadastrarAdvogado('ESTADUAL', buildProcesso(), 'SP', undefined),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.cadastrarAdvogado('ESTADUAL', buildProcesso(), 'SP', undefined),
      ).rejects.toThrow('UF é obrigatória para cadastro de advogado');
    });

    it('deve mapear NoValidLawyersError para BadRequestException', async () => {
      (cadastrarAdvogadoUseCase.execute as jest.Mock).mockRejectedValue(
        new NoValidLawyersError(),
      );

      await expect(
        service.cadastrarAdvogado('ESTADUAL', buildProcesso(), 'SP', undefined),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.cadastrarAdvogado('ESTADUAL', buildProcesso(), 'SP', undefined),
      ).rejects.toThrow('Não há advogados válidos para cadastrar');
    });

    it('deve mapear LawyerRegistrationFailedError para BadRequestException', async () => {
      const msg = 'Falha no gateway';
      (cadastrarAdvogadoUseCase.execute as jest.Mock).mockRejectedValue(
        new LawyerRegistrationFailedError(msg, new Error('cause')),
      );

      await expect(
        service.cadastrarAdvogado('ESTADUAL', buildProcesso(), 'SP', undefined),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.cadastrarAdvogado('ESTADUAL', buildProcesso(), 'SP', undefined),
      ).rejects.toThrow(msg);
    });

    it('deve logar erro e propagar falha quando erro inesperado', async () => {
      (cadastrarAdvogadoUseCase.execute as jest.Mock).mockRejectedValue(
        new Error('falha gateway'),
      );

      await expect(
        service.cadastrarAdvogado('ESTADUAL', buildProcesso(), 'SP', undefined),
      ).rejects.toThrow(
        'Falha ao processar cadastro de advogado: falha gateway',
      );

      expect(logger.error).toHaveBeenCalled();
    });
  });
});

function buildProcesso() {
  return {
    ADVOGADO_PARTE_ADVERSA: 'Adv 1',
    NUMERO_OAB: '123',
  };
}
