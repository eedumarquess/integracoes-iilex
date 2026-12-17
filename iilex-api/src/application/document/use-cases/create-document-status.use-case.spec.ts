import { Test, TestingModule } from '@nestjs/testing';
import { CreateDocumentStatusUseCase } from './create-document-status.use-case';
import { IDocumentStatusRepository } from '../ports/document-status.repository';
import { DOCUMENT_STATUS_REPOSITORY } from '../../ports/tokens';
import { DocumentStatus } from '../../../domain/entities/document-status';
import { Status } from '../../../domain/enums/status';

describe('CreateDocumentStatusUseCase', () => {
  let useCase: CreateDocumentStatusUseCase;
  let documentStatusRepository: jest.Mocked<IDocumentStatusRepository>;

  const mockDocumentStatus: DocumentStatus = {
    id: 1,
    npu: 'npu-x',
    status: Status.PENDENTE,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-02'),
  };

  beforeEach(async () => {
    const mockRepo: jest.Mocked<IDocumentStatusRepository> = {
      create: jest.fn().mockResolvedValue(mockDocumentStatus),
      update: jest.fn().mockResolvedValue(mockDocumentStatus),
      findByNpu: jest.fn().mockResolvedValue(null),
      findLocked: jest.fn().mockResolvedValue([]),
    };
    documentStatusRepository = mockRepo;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateDocumentStatusUseCase,
        {
          provide: DOCUMENT_STATUS_REPOSITORY,
          useValue: mockRepo,
        },
      ],
    }).compile();

    useCase = module.get<CreateDocumentStatusUseCase>(
      CreateDocumentStatusUseCase,
    );
  });

  it('deve retornar DocumentStatus e chamar create com npu e status corretos', async () => {
    const npu = 'npu-x';
    const status = Status.PENDENTE;
    const result = await useCase.execute(npu, status);

    expect(result).toEqual(mockDocumentStatus);
    expect(documentStatusRepository.create).toHaveBeenCalledTimes(1);
    expect(documentStatusRepository.create).toHaveBeenCalledWith(npu, status);
  });

  it('deve chamar create com Status.CONCLUIDO quando informado', async () => {
    const npu = '0001234-56.2024.8.26.0100';
    const created: DocumentStatus = {
      ...mockDocumentStatus,
      npu,
      status: Status.CONCLUIDO,
    };
    documentStatusRepository.create.mockResolvedValue(created);

    const result = await useCase.execute(npu, Status.CONCLUIDO);

    expect(result.status).toBe(Status.CONCLUIDO);
    expect(documentStatusRepository.create).toHaveBeenCalledWith(
      npu,
      Status.CONCLUIDO,
    );
  });
});
