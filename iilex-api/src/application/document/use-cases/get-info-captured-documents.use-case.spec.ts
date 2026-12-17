import { Test, TestingModule } from '@nestjs/testing';
import { GetInfoCapturedDocumentsUseCase } from './get-info-captured-documents.use-case';
import { IDocumentRepository } from '../ports/document.repository';
import { DOCUMENT_REPOSITORY } from '../../ports/tokens';
import { CapturedDocument } from '../../../domain/entities/captured-document';

describe('GetInfoCapturedDocumentsUseCase', () => {
  let useCase: GetInfoCapturedDocumentsUseCase;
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
      getInfoCapturedDocuments: jest.fn().mockResolvedValue(mockDocuments),
      getInfoCapturedDocumentsLimited: jest.fn().mockResolvedValue([]),
      getCapturedDocuments: jest.fn().mockResolvedValue([]),
    };
    documentRepository = mockRepo;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetInfoCapturedDocumentsUseCase,
        {
          provide: DOCUMENT_REPOSITORY,
          useValue: mockRepo,
        },
      ],
    }).compile();

    useCase = module.get<GetInfoCapturedDocumentsUseCase>(
      GetInfoCapturedDocumentsUseCase,
    );
  });

  it('deve retornar array do repositório e chamar getInfoCapturedDocuments uma vez', async () => {
    const result = await useCase.execute();

    expect(result).toEqual(mockDocuments);
    expect(documentRepository.getInfoCapturedDocuments).toHaveBeenCalledTimes(
      1,
    );
  });

  it('deve retornar array vazio quando o repositório retornar lista vazia', async () => {
    documentRepository.getInfoCapturedDocuments.mockResolvedValue([]);

    const result = await useCase.execute();

    expect(result).toEqual([]);
  });
});
