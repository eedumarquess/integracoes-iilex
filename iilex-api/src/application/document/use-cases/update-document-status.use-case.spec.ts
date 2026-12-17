import { Test, TestingModule } from '@nestjs/testing';
import { UpdateDocumentStatusUseCase } from './update-document-status.use-case';
import { IDocumentStatusRepository } from '../ports/document-status.repository';
import { DOCUMENT_STATUS_REPOSITORY } from '../../ports/tokens';
import { DocumentStatus } from '../../../domain/entities/document-status';
import { Status } from '../../../domain/enums/status';

describe('UpdateDocumentStatusUseCase', () => {
  let useCase: UpdateDocumentStatusUseCase;
  let documentStatusRepository: jest.Mocked<IDocumentStatusRepository>;

  const mockDocumentStatus: DocumentStatus = {
    id: 1,
    npu: 'npu-x',
    status: Status.CONCLUIDO,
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
        UpdateDocumentStatusUseCase,
        {
          provide: DOCUMENT_STATUS_REPOSITORY,
          useValue: mockRepo,
        },
      ],
    }).compile();

    useCase = module.get<UpdateDocumentStatusUseCase>(
      UpdateDocumentStatusUseCase,
    );
  });

  it('deve retornar DocumentStatus e chamar update com npu e status corretos', async () => {
    const npu = 'npu-x';
    const status = Status.CONCLUIDO;
    const result = await useCase.execute(npu, status);

    expect(result).toEqual(mockDocumentStatus);
    expect(documentStatusRepository.update).toHaveBeenCalledTimes(1);
    expect(documentStatusRepository.update).toHaveBeenCalledWith(npu, status);
  });

  it('deve chamar update com Status.ERRO quando informado', async () => {
    const npu = '0001234-56.2024.8.26.0100';
    const updated: DocumentStatus = {
      ...mockDocumentStatus,
      npu,
      status: Status.ERRO,
    };
    documentStatusRepository.update.mockResolvedValue(updated);

    const result = await useCase.execute(npu, Status.ERRO);

    expect(result.status).toBe(Status.ERRO);
    expect(documentStatusRepository.update).toHaveBeenCalledWith(
      npu,
      Status.ERRO,
    );
  });
});
