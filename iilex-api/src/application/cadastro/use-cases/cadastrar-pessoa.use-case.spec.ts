import { CadastrarPessoaUseCase } from './cadastrar-pessoa.use-case';
import { ICadastroIilexGateway } from '../ports/cadastro-iilex.gateway';
import { IEnvironmentPort } from '../ports/environment.port';
import { IReuFixedMatcherPort } from '../ports/reu-fixed-matcher.port';
import { InvalidParteTypeError, NoDefendantRegisteredError } from '../errors';
import { ProcessoJudicial } from '../../../domain/entities/processo-judicial';
import { TipoPessoa } from '../../../domain/enums/tipo-pessoa.enum';

const buildProcesso = (
  overrides: Partial<ProcessoJudicial> = {},
): ProcessoJudicial => ({
  N_PROCESSO: '0000004-44.2024.8.10.0001',
  AUTOR: 'Joao Silva',
  CPF_CNPJ: '12345678901',
  REUPRINCIPAL: '',
  REU_PRINCIPAL: 'ACME SOCIEDADE DE CREDITO DIRETO',
  CPFCNPJREU: '98765432101',
  UF: 'SP',
  COMARCA: 'Sao Paulo',
  ORGAO: 'Justica Estadual',
  STATUS: 'Ativo',
  DATA_AJUIZAMENTO: '2023-01-01',
  TIPORITOACAO: 'Ordinario',
  VALOR_CAUSA: '10000.00',
  TIPO_DOCUMENTO: 'PDF',
  PATH: '/caminho/do/documento.pdf',
  DATA_AUDIENCIA: '2023-06-01',
  DATA_CITACAO: '2023-02-01',
  FASE_PROCESSUAL: 'Instrucao',
  JUSTIÇA: 'ESTADUAL',
  CLASSE_PROCESSO: 'Civel',
  ESCRITORIO: 'Escritorio A',
  ADVOGADO_OFENSOR: 'Carlos Mendes',
  VARA_CARTORIO: '2a Vara Civel',
  OBJETO_PRINCIPAL: 'Indenizacao',
  FORMA_RECEBIMENTO: 'Deposito',
  DESCONTOS_CONTA_BANCARIA: '500.00',
  tipo_imagem: 'JPEG',
  PARTES_PROCESSUAIS: {
    ADVOGADO_PARTE_ADVERSA: 'Ana Paula',
    CPF_CNPJ_ADVOGADO: '111.222.333-44',
    NUMERO_OAB: '123456',
    FORMA_PARTICAO: 'Contraditorio',
  },
  ...overrides,
});

const mockLogger = {
  log: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn(),
};

describe('CadastrarPessoaUseCase', () => {
  let gateway: jest.Mocked<ICadastroIilexGateway>;
  let env: jest.Mocked<IEnvironmentPort>;
  let reuMatcher: jest.Mocked<IReuFixedMatcherPort>;
  let useCase: CadastrarPessoaUseCase;

  beforeEach(() => {
    gateway = {
      insertPessoa: jest.fn(),
      findByNome: jest.fn(),
      findByDocumento: jest.fn(),
    };
    env = { isProd: jest.fn().mockReturnValue(false) };
    reuMatcher = {
      findMatchedRules: jest.fn().mockReturnValue({
        matchedRules: new Map(),
        reuFixoNomes: new Set(),
        fixedNormalizedNames: new Set(),
        matchedRuleIdToNome: new Map(),
      }),
      normalizarTexto: jest.fn((texto: string) => texto?.toUpperCase() ?? ''),
    };
    useCase = new CadastrarPessoaUseCase(gateway, env, reuMatcher, mockLogger);
  });

  it('deve cadastrar autor com sucesso', async () => {
    gateway.findByDocumento.mockResolvedValue([]);
    gateway.insertPessoa.mockResolvedValue({ id: '123' });

    const processo = buildProcesso({
      AUTOR: 'Joao Silva',
      CPF_CNPJ: '12345678901',
    });

    const result = await useCase.execute(processo, 'autor');

    expect(result).toEqual(['123']);
    expect(gateway.insertPessoa).toHaveBeenCalledWith({
      tipoPessoa: TipoPessoa.FISICA,
      tipoProcesso: processo.JUSTIÇA,
      nome: 'Joao Silva',
      documento: '12345678901',
      oab: undefined,
      escritorio: undefined,
      tipoParte: 'autor',
    });
  });

  it('deve reutilizar pessoa existente quando documento e nome coincidem', async () => {
    gateway.findByDocumento.mockResolvedValue([
      { idregistro: '999', texto1: 'JOAO SILVA' },
    ]);

    const processo = buildProcesso({
      AUTOR: 'Joao Silva',
      CPF_CNPJ: '123.456.789-01',
    });

    const result = await useCase.execute(processo, 'autor');

    expect(result).toEqual(['999']);
    expect(gateway.insertPessoa).not.toHaveBeenCalled();
  });

  it('deve retornar reu fixo sem inserir novo cadastro', async () => {
    const processo = buildProcesso({
      REU_PRINCIPAL: 'ACME SOCIEDADE DE CREDITO DIRETO',
      CPFCNPJREU: '11.222.333/0001-81',
    });

    const matchedRules = new Map([['1002', { id: '1002', idDev: '9002' }]]);
    const matchedRuleIdToNome = new Map([
      ['1002', 'ACME SOCIEDADE DE CREDITO DIRETO'],
    ]);
    reuMatcher.normalizarTexto.mockImplementation(
      (t: string) => t?.toUpperCase() ?? '',
    );
    reuMatcher.findMatchedRules.mockReturnValue({
      matchedRules,
      reuFixoNomes: new Set(['ACME SOCIEDADE DE CREDITO DIRETO']),
      fixedNormalizedNames: new Set(['ACME SOCIEDADE DE CREDITO DIRETO']),
      matchedRuleIdToNome,
    });

    const result = await useCase.execute(processo, 'reu');

    expect(result).toEqual(['9002']);
    expect(gateway.insertPessoa).not.toHaveBeenCalled();
  });

  it('deve lançar InvalidParteTypeError para tipo de parte inválido', async () => {
    const processo = buildProcesso();

    await expect(useCase.execute(processo, 'outro')).rejects.toThrow(
      InvalidParteTypeError,
    );
    await expect(useCase.execute(processo, 'outro')).rejects.toThrow(
      'Tipo de parte inválido: outro',
    );
  });

  it('deve lançar NoDefendantRegisteredError quando nenhum réu for cadastrado', async () => {
    const processo = buildProcesso({
      REU_PRINCIPAL: 'Reu Qualquer',
      CPFCNPJREU: '12345678901',
    });
    reuMatcher.findMatchedRules.mockReturnValue({
      matchedRules: new Map(),
      reuFixoNomes: new Set(),
      fixedNormalizedNames: new Set(),
      matchedRuleIdToNome: new Map(),
    });
    gateway.findByDocumento.mockResolvedValue([]);
    gateway.insertPessoa.mockResolvedValue({ id: '' });

    await expect(useCase.execute(processo, 'reu')).rejects.toThrow(
      NoDefendantRegisteredError,
    );
  });
});
