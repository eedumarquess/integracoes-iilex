import { Test, TestingModule } from '@nestjs/testing';
import { GetInfoCapturedDocumentsLimitedUseCase } from './get-info-captured-documents-limited.use-case';
import { IDocumentRepository } from '../ports/document.repository';
import { DOCUMENT_REPOSITORY } from '../../ports/tokens';
import { CapturedDocument } from '../../../domain/entities/captured-document';

describe('GetInfoCapturedDocumentsLimitedUseCase', () => {
  let useCase: GetInfoCapturedDocumentsLimitedUseCase;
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
      getInfoCapturedDocumentsLimited: jest
        .fn()
        .mockResolvedValue(mockDocuments),
      getCapturedDocuments: jest.fn().mockResolvedValue([]),
    };
    documentRepository = mockRepo;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetInfoCapturedDocumentsLimitedUseCase,
        {
          provide: DOCUMENT_REPOSITORY,
          useValue: mockRepo,
        },
      ],
    }).compile();

    useCase = module.get<GetInfoCapturedDocumentsLimitedUseCase>(
      GetInfoCapturedDocumentsLimitedUseCase,
    );
  });

  it('deve retornar array do repositório e chamar getInfoCapturedDocumentsLimited com default 10', async () => {
    const result = await useCase.execute();

    expect(result).toEqual(mockDocuments);
    expect(
      documentRepository.getInfoCapturedDocumentsLimited,
    ).toHaveBeenCalledTimes(1);
    expect(
      documentRepository.getInfoCapturedDocumentsLimited,
    ).toHaveBeenCalledWith(10);
  });

  it('deve chamar o repositório com limit 5 quando execute(5)', async () => {
    await useCase.execute(5);

    expect(
      documentRepository.getInfoCapturedDocumentsLimited,
    ).toHaveBeenCalledWith(5);
  });

  it('deve retornar array vazio quando o repositório retornar lista vazia', async () => {
    documentRepository.getInfoCapturedDocumentsLimited.mockResolvedValue([]);

    const result = await useCase.execute(20);

    expect(
      documentRepository.getInfoCapturedDocumentsLimited,
    ).toHaveBeenCalledWith(20);
    expect(result).toEqual([]);
  });
});
