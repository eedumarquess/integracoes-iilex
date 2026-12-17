import type { ProcessoApiData } from '../../../domain/processo/processo.interface';
import type { AgendaIilexGateway } from '../ports/agenda-iilex.gateway';
import { PastaIILEXNotFoundError } from '../errors/pasta-iilex-not-found.error';
import { GetPastaIILEXUseCase } from './get-pasta-iilex.use-case';
import { SendAgendaAutomatizationUseCase } from './send-agenda-automatization.use-case';

const makeProcesso = (
  overrides: Partial<ProcessoApiData> = {},
): ProcessoApiData =>
  ({
    texto1: '123',
    idtabaux2: '80',
    idtabaux16: '1',
    ...overrides,
  }) as ProcessoApiData;

describe('GetPastaIILEXUseCase', () => {
  let gateway: jest.Mocked<AgendaIilexGateway>;
  let useCase: GetPastaIILEXUseCase;

  beforeEach(() => {
    gateway = {
      queryPastaIILEX: jest.fn(),
      insertAgenda: jest.fn(),
    } as jest.Mocked<AgendaIilexGateway>;
    useCase = new GetPastaIILEXUseCase(gateway);
  });

  it('mapeia responsavel_externo por idtabaux2', async () => {
    gateway.queryPastaIILEX.mockResolvedValue({
      pasta_iilex: 'P-1',
      responsavel_externo: 'qualquer',
    });

    const result = await useCase.execute(makeProcesso({ idtabaux2: '12' }));

    expect(result).toEqual({
      pasta_iilex: 'P-1',
      responsavel_externo: '84',
    });
  });

  it('mapeia responsavel_externo por usuario', async () => {
    gateway.queryPastaIILEX.mockResolvedValue({
      pasta_iilex: 'P-2',
      responsavel_externo: 'danielle.batista',
    });

    const result = await useCase.execute(makeProcesso());

    expect(result).toEqual({
      pasta_iilex: 'P-2',
      responsavel_externo: '26',
    });
  });

  it('lança erro quando pasta não existe', async () => {
    gateway.queryPastaIILEX.mockResolvedValue(null);

    await expect(useCase.execute(makeProcesso())).rejects.toBeInstanceOf(
      PastaIILEXNotFoundError,
    );
  });
});

describe('SendAgendaAutomatizationUseCase', () => {
  let gateway: jest.Mocked<AgendaIilexGateway>;
  let getPasta: { execute: jest.Mock };
  let useCase: SendAgendaAutomatizationUseCase;
  const pasta = { pasta_iilex: 'P-1', responsavel_externo: '84' };

  beforeEach(() => {
    gateway = {
      queryPastaIILEX: jest.fn(),
      insertAgenda: jest.fn(),
    } as jest.Mocked<AgendaIilexGateway>;
    getPasta = { execute: jest.fn().mockResolvedValue(pasta) };
    useCase = new SendAgendaAutomatizationUseCase(
      gateway,
      getPasta as unknown as GetPastaIILEXUseCase,
    );
  });

  it('retorna quando config não existe', async () => {
    await useCase.execute({
      idprocesso: '1',
      processo: makeProcesso({ idtabaux2: '99', idtabaux16: '9' }),
    });

    expect(gateway.insertAgenda).not.toHaveBeenCalled();
  });

  it('envia uma agenda para processo trabalhista', async () => {
    await useCase.execute({
      idprocesso: '2',
      processo: makeProcesso({ idtabaux2: '41', idtabaux16: '3' }),
    });

    expect(gateway.insertAgenda).toHaveBeenCalledTimes(1);
    expect(gateway.insertAgenda).toHaveBeenCalledWith({
      pastaIilex: pasta,
      idprocesso: '2',
      processo: expect.any(Object),
      isTrabalhista: true,
    });
  });

  it('envia duas agendas quando não é trabalhista', async () => {
    await useCase.execute({
      idprocesso: '3',
      processo: makeProcesso({ idtabaux2: '80', idtabaux16: '1' }),
    });

    expect(gateway.insertAgenda).toHaveBeenCalledTimes(2);
    expect(gateway.insertAgenda.mock.calls[0][0].isTrabalhista).toBe(false);
    expect(gateway.insertAgenda.mock.calls[1][0].isTrabalhista).toBe(true);
  });
});
