import { InsertInModuleUseCase } from './insert-in-module.use-case';
import { InsertInModuleFailedError } from '../errors/insert-in-module-failed.error';
import type { InsertInModuleGateway } from '../ports/insert-in-module.gateway';

describe('InsertInModuleUseCase', () => {
  let gateway: jest.Mocked<InsertInModuleGateway>;
  let useCase: InsertInModuleUseCase;

  beforeEach(() => {
    gateway = { insertInModule: jest.fn() };
    useCase = new InsertInModuleUseCase(gateway);
  });

  it('works without logger (logger optional)', async () => {
    gateway.insertInModule.mockResolvedValue({ id: 123 } as any);
    const result = await useCase.execute({
      module: 'Judicial',
      params: { campo: 'valor' },
    });
    expect(result.id).toBe(123);
  });

  it('returns result when gateway returns id', async () => {
    gateway.insertInModule.mockResolvedValue({ id: 123, ok: true } as any);

    const result = await useCase.execute({
      module: 'Judicial',
      params: { campo: 'valor' },
    });

    expect(result).toMatchObject({ id: 123, ok: true });
  });

  it('returns result with id from gateway (adapter already extracts id)', async () => {
    gateway.insertInModule.mockResolvedValue({ id: 456 } as any);

    const result = await useCase.execute({
      module: 1,
      params: { campo: 'valor' },
    });

    expect(result.id).toBe(456);
  });

  it('throws InsertInModuleFailedError with cause when gateway throws', async () => {
    const originalError = new Error(
      'ID nao encontrado na resposta da API IILEX',
    );
    gateway.insertInModule.mockRejectedValue(originalError);

    await expect(
      useCase.execute({ module: 1, params: { campo: 'valor' } }),
    ).rejects.toThrow(InsertInModuleFailedError);

    await expect(
      useCase.execute({ module: 1, params: { campo: 'valor' } }),
    ).rejects.toMatchObject({
      module: 1,
      message: expect.stringContaining('Falha ao inserir no modulo'),
      cause: originalError,
    });
  });

  it('passes params through to gateway (normalization is adapter responsibility)', async () => {
    gateway.insertInModule.mockResolvedValue({ id: 1 } as any);
    const params = { Historico: 'x', Arquivo: 'y', campo: 'valor' };

    await useCase.execute({ module: 'Judicial', params });

    expect(gateway.insertInModule).toHaveBeenCalledWith('Judicial', params);
  });
});
