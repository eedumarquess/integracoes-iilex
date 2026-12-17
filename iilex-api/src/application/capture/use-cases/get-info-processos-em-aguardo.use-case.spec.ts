import { Test, TestingModule } from '@nestjs/testing';
import { GetInfoProcessosEmAguardoUseCase } from './get-info-processos-em-aguardo.use-case';
import { IProcessoEsperaGateway } from '../ports/processo-espera.gateway';
import { PROCESSO_ESPERA_GATEWAY } from '../../ports/tokens';
import { ProcessoEspera } from '../../../domain/entities/processo-espera';

describe('GetInfoProcessosEmAguardoUseCase', () => {
  let useCase: GetInfoProcessosEmAguardoUseCase;
  let processoEsperaGateway: jest.Mocked<IProcessoEsperaGateway>;

  const mockProcessosEspera: ProcessoEspera[] = [
    {
      id: 1,
      npu: '0001234-56.2024.8.26.0100',
      status: 'Não Capturado',
      idManagerCitacao: 'manager-1',
      idManagerInicial: null,
    },
    {
      id: 2,
      npu: '0005678-90.2024.8.26.0100',
      status: 'Não Capturado',
      idManagerCitacao: null,
      idManagerInicial: 'manager-2',
    },
  ];

  beforeEach(async () => {
    const mockGateway: jest.Mocked<IProcessoEsperaGateway> = {
      getInfoProcessosEmAguardo: jest
        .fn()
        .mockResolvedValue(mockProcessosEspera),
      sendProcessoEmAguardoFromKurier: jest.fn().mockResolvedValue(undefined),
      addIdDocumentoInicialInEspera: jest.fn().mockResolvedValue(undefined),
    };
    processoEsperaGateway = mockGateway;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetInfoProcessosEmAguardoUseCase,
        {
          provide: PROCESSO_ESPERA_GATEWAY,
          useValue: mockGateway,
        },
      ],
    }).compile();

    useCase = module.get<GetInfoProcessosEmAguardoUseCase>(
      GetInfoProcessosEmAguardoUseCase,
    );
  });

  it('deve retornar lista de processos em aguardo retornada pelo gateway', async () => {
    const status = 'Não Capturado';
    const result = await useCase.execute(status);

    expect(result).toEqual(mockProcessosEspera);
    expect(
      processoEsperaGateway.getInfoProcessosEmAguardo,
    ).toHaveBeenCalledTimes(1);
    expect(
      processoEsperaGateway.getInfoProcessosEmAguardo,
    ).toHaveBeenCalledWith(status);
  });

  it('deve chamar o gateway com o status informado', async () => {
    const status = 'AlgumStatus';
    processoEsperaGateway.getInfoProcessosEmAguardo.mockResolvedValue([]);

    await useCase.execute(status);

    expect(
      processoEsperaGateway.getInfoProcessosEmAguardo,
    ).toHaveBeenCalledWith('AlgumStatus');
  });

  it('deve retornar array vazio quando o gateway retornar lista vazia', async () => {
    processoEsperaGateway.getInfoProcessosEmAguardo.mockResolvedValue([]);

    const result = await useCase.execute('QualquerStatus');

    expect(result).toEqual([]);
  });
});
