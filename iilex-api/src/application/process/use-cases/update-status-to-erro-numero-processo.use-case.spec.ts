import { Test, TestingModule } from '@nestjs/testing';
import { UpdateStatusToErroNumeroProcessoUseCase } from './update-status-to-erro-numero-processo.use-case';
import { IEsteiraGateway } from '../../iilex/documento/ports/esteira.gateway';
import { ESTEIRA_GATEWAY } from '../../ports/tokens';

describe('UpdateStatusToErroNumeroProcessoUseCase', () => {
  let useCase: UpdateStatusToErroNumeroProcessoUseCase;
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
        UpdateStatusToErroNumeroProcessoUseCase,
        {
          provide: ESTEIRA_GATEWAY,
          useValue: mockGateway,
        },
      ],
    }).compile();

    useCase = module.get<UpdateStatusToErroNumeroProcessoUseCase>(
      UpdateStatusToErroNumeroProcessoUseCase,
    );
  });

  it('deve chamar updateStatusToErroNumeroProcesso no gateway com o idDocumento correto', async () => {
    const idDocumento = 'id-doc-1';

    await useCase.execute(idDocumento);

    expect(
      esteiraGateway.updateStatusToErroNumeroProcesso,
    ).toHaveBeenCalledTimes(1);
    expect(
      esteiraGateway.updateStatusToErroNumeroProcesso,
    ).toHaveBeenCalledWith(idDocumento);
  });

  it('deve completar sem lançar quando o gateway retorna', async () => {
    await expect(useCase.execute('id-doc-1')).resolves.toBeUndefined();
  });
});
