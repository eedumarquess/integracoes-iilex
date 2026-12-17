import { GetInfoByConfigurationUseCase } from './get-info-by-configuration.use-case';
import { ConfiguracoesModuloPort } from '../ports/configuracoes-modulo.port';

describe('GetInfoByConfigurationUseCase', () => {
  let configuracoesPort: jest.Mocked<ConfiguracoesModuloPort>;
  let useCase: GetInfoByConfigurationUseCase;

  beforeEach(() => {
    configuracoesPort = { getValorEncontrado: jest.fn() };
    useCase = new GetInfoByConfigurationUseCase(configuracoesPort);
  });

  it('delegates to port and returns result when found', async () => {
    configuracoesPort.getValorEncontrado.mockResolvedValue({
      found: true,
      id: 7,
    });

    const result = await useCase.execute(1, 'Sub', 'campo', 'abc');

    expect(configuracoesPort.getValorEncontrado).toHaveBeenCalledWith(
      1,
      'Sub',
      'campo',
      'abc',
    );
    expect(result).toEqual({ found: true, id: 7 });
  });

  it('delegates to port and returns result when not found', async () => {
    configuracoesPort.getValorEncontrado.mockResolvedValue({
      found: false,
      value: 'no-match',
    });

    const result = await useCase.execute(1, 'Sub', 'campo', 'no-match');

    expect(configuracoesPort.getValorEncontrado).toHaveBeenCalledWith(
      1,
      'Sub',
      'campo',
      'no-match',
    );
    expect(result).toEqual({ found: false, value: 'no-match' });
  });
});
