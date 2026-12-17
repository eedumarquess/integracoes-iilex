import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { AcmeService } from '../acme.service';
import { SendDocumentToIilexUseCase } from '../../../application/acme/use-cases/send-document-to-iilex.use-case';
import {
  DocumentNotFoundError,
  DocumentParseError,
  DocumentValidationError,
  LockAcquisitionError,
  ProcessAlreadyExistsError,
} from '../../../application/acme/errors';
import { DatabaseLoggerService } from '../../../infrastructure/logging/databaseLogger.service';
import { CorrelationIdService } from '../../../infrastructure/logging/correlation-id.service';

describe('AcmeService (facade)', () => {
  let service: AcmeService;
  let useCase: { execute: jest.Mock; cleanupOrphanedLocks: jest.Mock };
  let logger: { error: jest.Mock; setContext: jest.Mock };
  let correlationIdService: { setDocumentContext: jest.Mock };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AcmeService,
        {
          provide: SendDocumentToIilexUseCase,
          useValue: {
            execute: jest.fn(),
            cleanupOrphanedLocks: jest.fn(),
          },
        },
        {
          provide: DatabaseLoggerService,
          useValue: {
            setContext: jest.fn(),
            error: jest.fn(),
          },
        },
        {
          provide: CorrelationIdService,
          useValue: {
            setDocumentContext: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AcmeService>(AcmeService);
    useCase = module.get(SendDocumentToIilexUseCase);
    logger = module.get(DatabaseLoggerService);
    correlationIdService = module.get(CorrelationIdService);
  });

  it('deve delegar envio ao use-case', async () => {
    useCase.execute.mockResolvedValue({ idExterno: 10, npu: '123' });

    const result = await service.sendDocumentToIilex('1');

    expect(useCase.execute).toHaveBeenCalledWith({ idDocumento: '1' });
    expect(correlationIdService.setDocumentContext).toHaveBeenCalledWith('1');
    expect(correlationIdService.setDocumentContext).toHaveBeenCalledWith(
      '1',
      '123',
    );
    expect(result).toEqual({ idExterno: 10, npu: '123' });
  });

  it.each([
    new DocumentNotFoundError('nao encontrado'),
    new DocumentValidationError('invalido'),
    new ProcessAlreadyExistsError('duplicado'),
    new LockAcquisitionError('lock'),
  ])('deve mapear erro de negocio para BadRequestException', async (error) => {
    useCase.execute.mockRejectedValue(error);

    await expect(service.sendDocumentToIilex('1')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('deve mapear erro de parse para InternalServerErrorException', async () => {
    useCase.execute.mockRejectedValue(new DocumentParseError('parse'));

    await expect(service.sendDocumentToIilex('1')).rejects.toBeInstanceOf(
      InternalServerErrorException,
    );
  });

  it('deve mapear erro desconhecido para InternalServerErrorException e logar', async () => {
    useCase.execute.mockRejectedValue(new Error('falha geral'));

    await expect(service.sendDocumentToIilex('1')).rejects.toBeInstanceOf(
      InternalServerErrorException,
    );
    expect(logger.error).toHaveBeenCalled();
  });

  it('deve delegar cleanup de lock orfao', async () => {
    useCase.cleanupOrphanedLocks.mockResolvedValue(undefined);

    await service.cleanupOrphanedLocks();

    expect(useCase.cleanupOrphanedLocks).toHaveBeenCalled();
  });
});
