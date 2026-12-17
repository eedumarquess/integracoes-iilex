import { CadastrarAdvogadoUseCase } from './cadastrar-advogado.use-case';
import { ICadastroIilexGateway } from '../ports/cadastro-iilex.gateway';
import {
  InvalidProcessDataError,
  LawyerRegistrationFailedError,
  MissingUFError,
  NoValidLawyersError,
} from '../errors';

const buildProcesso = (overrides: Record<string, string | undefined> = {}) => ({
  ADVOGADO_PARTE_ADVERSA: 'Advogado A|Advogado B',
  NUMERO_OAB: '123|456',
  ...overrides,
});

const mockLogger = {
  log: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn(),
};

describe('CadastrarAdvogadoUseCase', () => {
  let gateway: jest.Mocked<ICadastroIilexGateway>;
  let useCase: CadastrarAdvogadoUseCase;

  beforeEach(() => {
    gateway = {
      insertPessoa: jest.fn(),
      findByNome: jest.fn(),
      findByDocumento: jest.fn(),
    };
    useCase = new CadastrarAdvogadoUseCase(gateway, mockLogger);
  });

  it('deve lançar InvalidProcessDataError quando falta ADVOGADO_PARTE_ADVERSA ou NUMERO_OAB', async () => {
    await expect(
      useCase.execute('ESTADUAL', { NUMERO_OAB: '123' }, 'SP', 'Escritorio'),
    ).rejects.toThrow(InvalidProcessDataError);

    await expect(
      useCase.execute(
        'ESTADUAL',
        { ADVOGADO_PARTE_ADVERSA: 'Adv' },
        'SP',
        'Escritorio',
      ),
    ).rejects.toThrow(InvalidProcessDataError);
  });

  it('deve lançar MissingUFError quando UF está vazia', async () => {
    await expect(
      useCase.execute('ESTADUAL', buildProcesso(), '', 'Escritorio'),
    ).rejects.toThrow(MissingUFError);

    await expect(
      useCase.execute('ESTADUAL', buildProcesso(), '   ', 'Escritorio'),
    ).rejects.toThrow(MissingUFError);
  });

  it('deve lançar NoValidLawyersError quando não há entradas válidas após pareamento', async () => {
    await expect(
      useCase.execute(
        'ESTADUAL',
        buildProcesso({ ADVOGADO_PARTE_ADVERSA: '  |  ', NUMERO_OAB: '  |  ' }),
        'SP',
        undefined,
      ),
    ).rejects.toThrow(NoValidLawyersError);
  });

  it('deve filtrar entradas inválidas e cadastrar só as válidas', async () => {
    gateway.findByNome.mockResolvedValue([]);
    gateway.insertPessoa.mockResolvedValue({ id: 'novo' });

    const result = await useCase.execute(
      'ESTADUAL',
      buildProcesso({
        ADVOGADO_PARTE_ADVERSA: 'Adv A|  |Adv C',
        NUMERO_OAB: '111|222|333',
      }),
      'SP',
      undefined,
    );

    expect(result).toHaveLength(1);
    expect(gateway.insertPessoa).toHaveBeenCalledTimes(2);
  });

  it('deve retornar id existente quando advogado ja cadastrado', async () => {
    gateway.findByNome
      .mockResolvedValueOnce([
        { idregistro: 'existente', texto1: 'ADVOGADO A' },
      ])
      .mockResolvedValueOnce([]);
    gateway.insertPessoa.mockResolvedValue({ id: 'novo' });

    const result = await useCase.execute(
      'ESTADUAL',
      buildProcesso(),
      'SP',
      'Escritorio 1|Escritorio 2',
    );

    expect(result).toEqual(['existente']);
    expect(gateway.insertPessoa).toHaveBeenCalledTimes(1);
  });

  it('deve casar escritório pelo índice original quando há entradas inválidas no meio', async () => {
    gateway.findByNome.mockResolvedValue([]);
    gateway.insertPessoa.mockResolvedValue({ id: 'novo' });

    await useCase.execute(
      'ESTADUAL',
      buildProcesso({
        ADVOGADO_PARTE_ADVERSA: 'Adv A|  |Adv C',
        NUMERO_OAB: '111|222|333',
      }),
      'SP',
      'Escritorio E1|Escritorio E2|Escritorio E3',
    );

    expect(gateway.insertPessoa).toHaveBeenCalledTimes(2);
    expect(gateway.insertPessoa).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ escritorio: 'Escritorio E1' }),
    );
    expect(gateway.insertPessoa).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ escritorio: 'Escritorio E3' }),
    );
  });

  it('deve retornar os que deram certo quando um cadastro falha (best-effort)', async () => {
    gateway.findByNome.mockResolvedValue([]);
    gateway.insertPessoa
      .mockResolvedValueOnce({ id: 'id-1' })
      .mockRejectedValueOnce(new Error('erro Iilex'))
      .mockResolvedValueOnce({ id: 'id-3' });

    const result = await useCase.execute(
      'ESTADUAL',
      buildProcesso({
        ADVOGADO_PARTE_ADVERSA: 'Adv 1|Adv 2|Adv 3',
        NUMERO_OAB: '1|2|3',
      }),
      'SP',
      undefined,
    );

    expect(result).toEqual(['id-1']);
    expect(gateway.insertPessoa).toHaveBeenCalledTimes(3);
  });

  it('deve lançar LawyerRegistrationFailedError quando todos os cadastros falham', async () => {
    gateway.findByNome.mockResolvedValue([]);
    gateway.insertPessoa.mockRejectedValue(new Error('erro Iilex'));

    await expect(
      useCase.execute('ESTADUAL', buildProcesso(), 'SP', undefined),
    ).rejects.toThrow(LawyerRegistrationFailedError);

    expect(gateway.insertPessoa).toHaveBeenCalledTimes(2);
  });
});
