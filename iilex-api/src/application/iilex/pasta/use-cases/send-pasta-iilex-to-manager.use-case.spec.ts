import { Test, TestingModule } from '@nestjs/testing';
import { SendPastaIILEXToManagerUseCase } from './send-pasta-iilex-to-manager.use-case';
import { IDocumentoCriterioGateway } from '../ports/documento-criterio.gateway';
import { DOCUMENTO_CRITERIO_GATEWAY } from '../../../ports/tokens';

describe('SendPastaIILEXToManagerUseCase', () => {
  let useCase: SendPastaIILEXToManagerUseCase;
  let documentoCriterioGateway: jest.Mocked<IDocumentoCriterioGateway>;

  beforeEach(async () => {
    const mockGateway: jest.Mocked<IDocumentoCriterioGateway> = {
      sendPastaIILEXToManager: jest.fn().mockResolvedValue(undefined),
    };
    documentoCriterioGateway = mockGateway;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SendPastaIILEXToManagerUseCase,
        {
          provide: DOCUMENTO_CRITERIO_GATEWAY,
          useValue: mockGateway,
        },
      ],
    }).compile();

    useCase = module.get<SendPastaIILEXToManagerUseCase>(
      SendPastaIILEXToManagerUseCase,
    );
  });

  it('deve chamar sendPastaIILEXToManager no gateway com idDocumento e pastaIilex corretos', async () => {
    const idDocumento = 'id-doc-1';
    const pastaIilex = 'pasta/iilex';

    await useCase.execute(idDocumento, pastaIilex);

    expect(
      documentoCriterioGateway.sendPastaIILEXToManager,
    ).toHaveBeenCalledTimes(1);
    expect(
      documentoCriterioGateway.sendPastaIILEXToManager,
    ).toHaveBeenCalledWith(idDocumento, pastaIilex);
  });

  it('deve completar sem lançar quando o gateway retorna', async () => {
    await expect(
      useCase.execute('id-doc-1', 'pasta/iilex'),
    ).resolves.toBeUndefined();
  });
});
