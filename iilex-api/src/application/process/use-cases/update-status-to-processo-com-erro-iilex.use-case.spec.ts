import { Test, TestingModule } from '@nestjs/testing';
import { UpdateStatusToProcessoComErroIILEXUseCase } from './update-status-to-processo-com-erro-iilex.use-case';
import { IEsteiraGateway } from '../../iilex/documento/ports/esteira.gateway';
import { ESTEIRA_GATEWAY } from '../../ports/tokens';

describe('UpdateStatusToProcessoComErroIILEXUseCase', () => {
  let useCase: UpdateStatusToProcessoComErroIILEXUseCase;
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
        UpdateStatusToProcessoComErroIILEXUseCase,
        {
          provide: ESTEIRA_GATEWAY,
          useValue: mockGateway,
        },
      ],
    }).compile();

    useCase = module.get<UpdateStatusToProcessoComErroIILEXUseCase>(
      UpdateStatusToProcessoComErroIILEXUseCase,
    );
  });

  it('deve chamar updateStatusToProcessoComErroIILEX no gateway com o idDocumento correto', async () => {
    const idDocumento = 'id-doc-1';

    await useCase.execute(idDocumento);

    expect(
      esteiraGateway.updateStatusToProcessoComErroIILEX,
    ).toHaveBeenCalledTimes(1);
    expect(
      esteiraGateway.updateStatusToProcessoComErroIILEX,
    ).toHaveBeenCalledWith(idDocumento);
  });

  it('deve completar sem lançar quando o gateway retorna', async () => {
    await expect(useCase.execute('id-doc-1')).resolves.toBeUndefined();
  });
});
