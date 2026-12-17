import { Test, TestingModule } from '@nestjs/testing';
import { SendProcessoEmAguardoFromKurierUseCase } from './send-processo-em-aguardo-from-kurier.use-case';
import { IProcessoEsperaGateway } from '../ports/processo-espera.gateway';
import { PROCESSO_ESPERA_GATEWAY } from '../../ports/tokens';

describe('SendProcessoEmAguardoFromKurierUseCase', () => {
  let useCase: SendProcessoEmAguardoFromKurierUseCase;
  let processoEsperaGateway: jest.Mocked<IProcessoEsperaGateway>;

  beforeEach(async () => {
    const mockGateway: jest.Mocked<IProcessoEsperaGateway> = {
      getInfoProcessosEmAguardo: jest.fn().mockResolvedValue([]),
      sendProcessoEmAguardoFromKurier: jest.fn().mockResolvedValue(undefined),
      addIdDocumentoInicialInEspera: jest.fn().mockResolvedValue(undefined),
    };
    processoEsperaGateway = mockGateway;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SendProcessoEmAguardoFromKurierUseCase,
        {
          provide: PROCESSO_ESPERA_GATEWAY,
          useValue: mockGateway,
        },
      ],
    }).compile();

    useCase = module.get<SendProcessoEmAguardoFromKurierUseCase>(
      SendProcessoEmAguardoFromKurierUseCase,
    );
  });

  it('deve chamar sendProcessoEmAguardoFromKurier no gateway com os argumentos corretos', async () => {
    const documentoNpu = '0001234-56.2024.8.26.0100';
    const idManager = 'id-manager-1';

    await useCase.execute(documentoNpu, idManager);

    expect(
      processoEsperaGateway.sendProcessoEmAguardoFromKurier,
    ).toHaveBeenCalledTimes(1);
    expect(
      processoEsperaGateway.sendProcessoEmAguardoFromKurier,
    ).toHaveBeenCalledWith(documentoNpu, idManager);
  });

  it('deve completar sem lançar quando o gateway retorna', async () => {
    await expect(
      useCase.execute('0001234-56.2024.8.26.0100', 'id-manager-1'),
    ).resolves.toBeUndefined();
  });
});
