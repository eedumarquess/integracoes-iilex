import { Test, TestingModule } from '@nestjs/testing';
import { SendDocumentToCaptureProcessUseCase } from './send-document-to-capture-process.use-case';
import { IPreCapFilaGateway } from '../ports/pre-cap-fila.gateway';
import { PRE_CAP_FILA_GATEWAY } from '../../ports/tokens';
import { obterInformacoesTribunal } from '../../../infrastructure/shared/tribunal-mapper';

jest.mock('../../../infrastructure/shared/tribunal-mapper', () => ({
  obterInformacoesTribunal: jest.fn(),
}));

const mockObterInformacoesTribunal =
  obterInformacoesTribunal as jest.MockedFunction<
    typeof obterInformacoesTribunal
  >;

const mockTribunalResult = {
  tribunal: 'TJSP',
  portal: 'ESAJ',
  uf: '8.26',
  isSegundaInstancia: false,
  temMultiplosPortais: false,
  portaisDisponiveis: ['ESAJ'],
};

describe('SendDocumentToCaptureProcessUseCase', () => {
  let useCase: SendDocumentToCaptureProcessUseCase;
  let preCapFilaGateway: jest.Mocked<IPreCapFilaGateway>;

  beforeEach(async () => {
    const mockGateway: jest.Mocked<IPreCapFilaGateway> = {
      sendDocumentToCaptureProcess: jest.fn().mockResolvedValue(undefined),
    };
    preCapFilaGateway = mockGateway;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SendDocumentToCaptureProcessUseCase,
        {
          provide: PRE_CAP_FILA_GATEWAY,
          useValue: mockGateway,
        },
      ],
    }).compile();

    useCase = module.get<SendDocumentToCaptureProcessUseCase>(
      SendDocumentToCaptureProcessUseCase,
    );
    jest.clearAllMocks();
  });

  describe('validação de nProcesso', () => {
    it('deve lançar erro quando numero do processo for vazio', async () => {
      await expect(useCase.execute('')).rejects.toThrow(
        'Numero do processo e obrigatorio',
      );
      await expect(useCase.execute('')).rejects.toThrow(Error);
      expect(
        preCapFilaGateway.sendDocumentToCaptureProcess,
      ).not.toHaveBeenCalled();
    });

    it('deve lançar erro quando numero do processo for undefined', async () => {
      await expect(
        useCase.execute(undefined as unknown as string),
      ).rejects.toThrow('Numero do processo e obrigatorio');
      expect(
        preCapFilaGateway.sendDocumentToCaptureProcess,
      ).not.toHaveBeenCalled();
    });
  });

  describe('quando tribunal e portal são informados', () => {
    it('deve chamar o gateway com os parâmetros corretos', async () => {
      const nProcesso = '0001234-56.2024.8.26.0100';
      const tribunal = 'TJSP';
      const portal = 'ESAJ';

      await useCase.execute(nProcesso, tribunal, portal);

      expect(
        preCapFilaGateway.sendDocumentToCaptureProcess,
      ).toHaveBeenCalledTimes(1);
      expect(
        preCapFilaGateway.sendDocumentToCaptureProcess,
      ).toHaveBeenCalledWith(
        nProcesso,
        tribunal,
        portal,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
      );
    });

    it('deve repassar dataAutuacao, classeProcessual, linkProcesso, idTipoProc e idParamManager quando informados', async () => {
      const dataAutuacao = new Date('2024-01-15');
      await useCase.execute(
        '0001234-56.2024.8.26.0100',
        'TJSP',
        'ESAJ',
        dataAutuacao,
        'ClasseX',
        'https://link.com',
        1,
        100,
      );

      expect(
        preCapFilaGateway.sendDocumentToCaptureProcess,
      ).toHaveBeenCalledWith(
        '0001234-56.2024.8.26.0100',
        'TJSP',
        'ESAJ',
        dataAutuacao,
        'ClasseX',
        'https://link.com',
        1,
        100,
      );
    });

    it('deve enviar undefined para dataAutuacao quando for data inválida', async () => {
      const invalidDate = new Date('invalid');
      await useCase.execute(
        '0001234-56.2024.8.26.0100',
        'TJSP',
        'ESAJ',
        invalidDate,
      );

      expect(
        preCapFilaGateway.sendDocumentToCaptureProcess,
      ).toHaveBeenCalledWith(
        '0001234-56.2024.8.26.0100',
        'TJSP',
        'ESAJ',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
      );
    });
  });

  describe('quando tribunal ou portal não são informados', () => {
    it('deve obter tribunal e portal via obterInformacoesTribunal e chamar o gateway', async () => {
      mockObterInformacoesTribunal.mockReturnValue(mockTribunalResult);

      await useCase.execute('0001234-56.2024.8.26.0100');

      expect(mockObterInformacoesTribunal).toHaveBeenCalledWith(
        undefined,
        '0001234-56.2024.8.26.0100',
      );
      expect(
        preCapFilaGateway.sendDocumentToCaptureProcess,
      ).toHaveBeenCalledWith(
        '0001234-56.2024.8.26.0100',
        'TJSP',
        'ESAJ',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
      );
    });

    it('deve preencher apenas tribunal quando portal for informado', async () => {
      mockObterInformacoesTribunal.mockReturnValue(mockTribunalResult);

      await useCase.execute('0001234-56.2024.8.26.0100', undefined, 'ESAJ');

      expect(
        preCapFilaGateway.sendDocumentToCaptureProcess,
      ).toHaveBeenCalledWith(
        '0001234-56.2024.8.26.0100',
        'TJSP',
        'ESAJ',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
      );
    });

    it('deve preencher apenas portal quando tribunal for informado', async () => {
      mockObterInformacoesTribunal.mockReturnValue(mockTribunalResult);

      await useCase.execute('0001234-56.2024.8.26.0100', 'TJSP');

      expect(
        preCapFilaGateway.sendDocumentToCaptureProcess,
      ).toHaveBeenCalledWith(
        '0001234-56.2024.8.26.0100',
        'TJSP',
        'ESAJ',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
      );
    });

    it('deve lançar erro quando obterInformacoesTribunal retornar null', async () => {
      mockObterInformacoesTribunal.mockReturnValue(null);

      await expect(
        useCase.execute('0001234-56.2024.8.26.0100'),
      ).rejects.toThrow(
        'Nao foi possivel determinar tribunal e portal para o processo 0001234-56.2024.8.26.0100.',
      );
      expect(
        preCapFilaGateway.sendDocumentToCaptureProcess,
      ).not.toHaveBeenCalled();
    });
  });
});
