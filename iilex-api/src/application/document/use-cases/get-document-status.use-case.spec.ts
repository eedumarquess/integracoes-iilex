import { Test, TestingModule } from '@nestjs/testing';
import { GetDocumentStatusUseCase } from './get-document-status.use-case';
import { IDocumentStatusRepository } from '../ports/document-status.repository';
import { DOCUMENT_STATUS_REPOSITORY } from '../../ports/tokens';
import { DocumentStatus } from '../../../domain/entities/document-status';
import { Status } from '../../../domain/enums/status';

describe('GetDocumentStatusUseCase', () => {
  let useCase: GetDocumentStatusUseCase;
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
      findByNpu: jest.fn().mockResolvedValue(mockDocumentStatus),
      findLocked: jest.fn().mockResolvedValue([]),
    };
    documentStatusRepository = mockRepo;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetDocumentStatusUseCase,
        {
          provide: DOCUMENT_STATUS_REPOSITORY,
          useValue: mockRepo,
        },
      ],
    }).compile();

    useCase = module.get<GetDocumentStatusUseCase>(GetDocumentStatusUseCase);
  });

  it('deve retornar DocumentStatus quando findByNpu retorna um registro', async () => {
    const npu = 'npu-x';
    const result = await useCase.execute(npu);

    expect(result).toEqual(mockDocumentStatus);
    expect(documentStatusRepository.findByNpu).toHaveBeenCalledTimes(1);
    expect(documentStatusRepository.findByNpu).toHaveBeenCalledWith(npu);
  });

  it('deve retornar null quando findByNpu retorna null', async () => {
    documentStatusRepository.findByNpu.mockResolvedValue(null);

    const result = await useCase.execute('npu-inexistente');

    expect(result).toBeNull();
    expect(documentStatusRepository.findByNpu).toHaveBeenCalledWith(
      'npu-inexistente',
    );
  });

  it('deve chamar findByNpu com o NPU informado', async () => {
    const npu = '0001234-56.2024.8.26.0100';
    await useCase.execute(npu);

    expect(documentStatusRepository.findByNpu).toHaveBeenCalledWith(npu);
  });
});
