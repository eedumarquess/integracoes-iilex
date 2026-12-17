import { Test, TestingModule } from '@nestjs/testing';
import { GetCapturedDocumentsUseCase } from './get-captured-documents.use-case';
import { IDocumentRepository } from '../ports/document.repository';
import { DOCUMENT_REPOSITORY } from '../../ports/tokens';
import { CapturedDocument } from '../../../domain/entities/captured-document';

describe('GetCapturedDocumentsUseCase', () => {
  let useCase: GetCapturedDocumentsUseCase;
  let documentRepository: jest.Mocked<IDocumentRepository>;

  const mockDocuments: CapturedDocument[] = [
    {
      idDocumento: 1,
      processoJudicial: '0001234-56.2024.8.26.0100',
      partesProcessuais: 'Parte A',
    },
    {
      idDocumento: 2,
      processoJudicial: '0005678-90.2024.8.26.0100',
      partesProcessuais: null,
    },
  ];

  beforeEach(async () => {
    const mockRepo: jest.Mocked<IDocumentRepository> = {
      getInfoCapturedDocuments: jest.fn().mockResolvedValue([]),
      getInfoCapturedDocumentsLimited: jest.fn().mockResolvedValue([]),
      getCapturedDocuments: jest.fn().mockResolvedValue(mockDocuments),
    };
    documentRepository = mockRepo;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetCapturedDocumentsUseCase,
        {
          provide: DOCUMENT_REPOSITORY,
          useValue: mockRepo,
        },
      ],
    }).compile();

    useCase = module.get<GetCapturedDocumentsUseCase>(
      GetCapturedDocumentsUseCase,
    );
  });

  it('deve retornar array do repositório e chamar getCapturedDocuments uma vez', async () => {
    const result = await useCase.execute();

    expect(result).toEqual(mockDocuments);
    expect(documentRepository.getCapturedDocuments).toHaveBeenCalledTimes(1);
  });

  it('deve retornar array vazio quando o repositório retornar lista vazia', async () => {
    documentRepository.getCapturedDocuments.mockResolvedValue([]);

    const result = await useCase.execute();

    expect(result).toEqual([]);
  });
});
