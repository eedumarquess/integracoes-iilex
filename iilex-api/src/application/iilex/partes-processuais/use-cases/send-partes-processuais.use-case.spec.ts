import { SendPartesProcessuaisUseCase } from './send-partes-processuais.use-case';
import type { IilexApiPort } from '../../core/ports/iilex-api.port';
import type { ProcessoErroPort } from '../../core/ports/processo-erro.port';
import type { LoggerPort } from '../../core/ports/logger.port';

describe('SendPartesProcessuaisUseCase', () => {
  let iilexApi: jest.Mocked<IilexApiPort>;
  let processoErro: jest.Mocked<ProcessoErroPort>;
  let logger: jest.Mocked<LoggerPort>;
  let useCase: SendPartesProcessuaisUseCase;

  beforeEach(() => {
    iilexApi = { get: jest.fn(), post: jest.fn() } as any;
    processoErro = { marcarErroIilex: jest.fn() } as any;
    logger = { log: jest.fn(), warn: jest.fn(), error: jest.fn() } as any;
    useCase = new SendPartesProcessuaisUseCase(iilexApi, processoErro, logger);
  });

  it('does nothing when partes is not an array', async () => {
    await useCase.execute({ idprocesso: 1, partes: null }, 'doc-1');
    expect(iilexApi.post).not.toHaveBeenCalled();
  });

  it('does nothing when partes is empty array', async () => {
    await useCase.execute({ idprocesso: 1, partes: [] }, 'doc-1');
    expect(iilexApi.post).not.toHaveBeenCalled();
  });

  it('posts each parte to processofornecedores', async () => {
    iilexApi.post.mockResolvedValue(undefined);
    const params = {
      idprocesso: 100,
      partes: [
        { Nome: 'João', Forma_de_Participação: 'Autor' },
        { Nome: 'Maria', Forma_de_Participação: 'Ré' },
      ],
    };

    await useCase.execute(params);

    expect(iilexApi.post).toHaveBeenCalledTimes(2);
    expect(iilexApi.post).toHaveBeenNthCalledWith(
      1,
      '/api/public/v1/insert/modulo/Judicial/submodulo/processofornecedores',
      { idprocesso: '100', Nome: 'João', Forma_de_Participação: 'Autor' },
    );
    expect(iilexApi.post).toHaveBeenNthCalledWith(
      2,
      '/api/public/v1/insert/modulo/Judicial/submodulo/processofornecedores',
      { idprocesso: '100', Nome: 'Maria', Forma_de_Participação: 'Ré' },
    );
  });

  it('calls reportErroDocumento (via processoErro + logger) and rethrows when post fails and idDocumento is provided', async () => {
    iilexApi.post.mockRejectedValue(new Error('API error'));
    const params = {
      idprocesso: 1,
      partes: [{ Nome: 'X', Forma_de_Participação: 'Y' }],
    };

    await expect(useCase.execute(params, 'doc-123')).rejects.toThrow(
      'API error',
    );

    expect(logger.error).toHaveBeenCalled();
    expect(processoErro.marcarErroIilex).toHaveBeenCalledWith('doc-123');
  });

  it('rethrows when post fails without idDocumento (no marcarErroIilex)', async () => {
    iilexApi.post.mockRejectedValue(new Error('API error'));
    const params = {
      idprocesso: 1,
      partes: [{ Nome: 'X', Forma_de_Participação: 'Y' }],
    };

    await expect(useCase.execute(params)).rejects.toThrow('API error');

    expect(processoErro.marcarErroIilex).not.toHaveBeenCalled();
  });
});
