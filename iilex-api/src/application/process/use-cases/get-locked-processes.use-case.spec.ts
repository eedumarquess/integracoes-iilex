import { Test, TestingModule } from '@nestjs/testing';
import { GetLockedProcessesUseCase } from './get-locked-processes.use-case';
import { IDocumentStatusRepository } from '../../document/ports/document-status.repository';
import { DOCUMENT_STATUS_REPOSITORY } from '../../ports/tokens';
import { DocumentStatus } from '../../../domain/entities/document-status';
import { Status } from '../../../domain/enums/status';

describe('GetLockedProcessesUseCase', () => {
  let useCase: GetLockedProcessesUseCase;
  let documentStatusRepository: jest.Mocked<IDocumentStatusRepository>;

  const mockLockedProcesses: DocumentStatus[] = [
    {
      id: 1,
      npu: '0001234-56.2024.8.26.0100',
      status: Status.EM_PROCESSAMENTO_LOCK,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-02'),
    },
  ];

  beforeEach(async () => {
    const mockRepo: jest.Mocked<IDocumentStatusRepository> = {
      create: jest.fn().mockResolvedValue({} as DocumentStatus),
      update: jest.fn().mockResolvedValue({} as DocumentStatus),
      findByNpu: jest.fn().mockResolvedValue(null),
      findLocked: jest.fn().mockResolvedValue(mockLockedProcesses),
    };
    documentStatusRepository = mockRepo;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetLockedProcessesUseCase,
        {
          provide: DOCUMENT_STATUS_REPOSITORY,
          useValue: mockRepo,
        },
      ],
    }).compile();

    useCase = module.get<GetLockedProcessesUseCase>(GetLockedProcessesUseCase);
  });

  it('deve retornar array do repositório e chamar findLocked com Status.EM_PROCESSAMENTO_LOCK', async () => {
    const result = await useCase.execute();

    expect(result).toEqual(mockLockedProcesses);
    expect(documentStatusRepository.findLocked).toHaveBeenCalledTimes(1);
    expect(documentStatusRepository.findLocked).toHaveBeenCalledWith(
      Status.EM_PROCESSAMENTO_LOCK,
    );
  });

  it('deve retornar array vazio quando findLocked retornar lista vazia', async () => {
    documentStatusRepository.findLocked.mockResolvedValue([]);

    const result = await useCase.execute();

    expect(result).toEqual([]);
  });
});
