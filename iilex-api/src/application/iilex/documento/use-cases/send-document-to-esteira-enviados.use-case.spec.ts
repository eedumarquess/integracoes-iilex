import { Test, TestingModule } from '@nestjs/testing';
import { SendDocumentToEsteiraEnviadosUseCase } from './send-document-to-esteira-enviados.use-case';
import { IEsteiraGateway } from '../ports/esteira.gateway';
import { ESTEIRA_GATEWAY } from '../../../ports/tokens';

describe('SendDocumentToEsteiraEnviadosUseCase', () => {
  let useCase: SendDocumentToEsteiraEnviadosUseCase;
  let esteiraGateway: jest.Mocked<IEsteiraGateway>;

  beforeEach(async () => {
    const mockGateway: jest.Mocked<IEsteiraGateway> = {
      sendDocumentToEsteiraEnviados: jest.fn().mockResolvedValue(undefined),
      updateStatusToErroNumeroProcesso: jest.fn().mockResolvedValue(undefined),
      updateStatusToProcessoJaCadastrado: jest
        .fn()
        .mockResolvedValue(undefined),
      updateStatusToProcessoComErroIILEX: jest
        .fn()
        .mockResolvedValue(undefined),
    };
    esteiraGateway = mockGateway;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SendDocumentToEsteiraEnviadosUseCase,
        {
          provide: ESTEIRA_GATEWAY,
          useValue: mockGateway,
        },
      ],
    }).compile();

    useCase = module.get<SendDocumentToEsteiraEnviadosUseCase>(
      SendDocumentToEsteiraEnviadosUseCase,
    );
  });

  it('deve chamar sendDocumentToEsteiraEnviados no gateway com o idDocumento correto', async () => {
    const idDocumento = 'id-doc-1';

    await useCase.execute(idDocumento);

    expect(esteiraGateway.sendDocumentToEsteiraEnviados).toHaveBeenCalledTimes(
      1,
    );
    expect(esteiraGateway.sendDocumentToEsteiraEnviados).toHaveBeenCalledWith(
      idDocumento,
    );
  });

  it('deve completar sem lançar quando o gateway retorna', async () => {
    await expect(useCase.execute('id-doc-1')).resolves.toBeUndefined();
  });
});
