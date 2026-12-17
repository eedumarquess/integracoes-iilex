import { Test, TestingModule } from '@nestjs/testing';
import { AddIdDocumentoInicialInEsperaUseCase } from './add-id-documento-inicial-in-espera.use-case';
import { IProcessoEsperaGateway } from '../ports/processo-espera.gateway';
import { PROCESSO_ESPERA_GATEWAY } from '../../ports/tokens';

describe('AddIdDocumentoInicialInEsperaUseCase', () => {
  let useCase: AddIdDocumentoInicialInEsperaUseCase;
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
        AddIdDocumentoInicialInEsperaUseCase,
        {
          provide: PROCESSO_ESPERA_GATEWAY,
          useValue: mockGateway,
        },
      ],
    }).compile();

    useCase = module.get<AddIdDocumentoInicialInEsperaUseCase>(
      AddIdDocumentoInicialInEsperaUseCase,
    );
  });

  it('deve chamar addIdDocumentoInicialInEspera no gateway com os argumentos corretos', async () => {
    const idManagerInicial = 'id-manager-1';
    const processoNpu = '0001234-56.2024.8.26.0100';

    await useCase.execute(idManagerInicial, processoNpu);

    expect(
      processoEsperaGateway.addIdDocumentoInicialInEspera,
    ).toHaveBeenCalledTimes(1);
    expect(
      processoEsperaGateway.addIdDocumentoInicialInEspera,
    ).toHaveBeenCalledWith(idManagerInicial, processoNpu);
  });

  it('deve completar sem lançar quando o gateway retorna', async () => {
    await expect(
      useCase.execute('id-manager-1', '0001234-56.2024.8.26.0100'),
    ).resolves.toBeUndefined();
  });
});
