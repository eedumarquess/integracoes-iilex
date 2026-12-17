import { BadRequestException } from '@nestjs/common';
import { AgendaService } from '../agenda.service';
import { PastaIILEXNotFoundError } from '../../../application/agenda/errors/pasta-iilex-not-found.error';
import type { ProcessoApiData } from '../../../domain/processo/processo.interface';

const makeProcesso = (overrides: Partial<ProcessoApiData> = {}) =>
  ({
    texto1: '123',
    ...overrides,
  }) as ProcessoApiData;

describe('AgendaService', () => {
  it('delega getPastaIILEX para o use-case', async () => {
    const getPastaIILEXUseCase = {
      execute: jest.fn().mockResolvedValue({
        pasta_iilex: 'P-1',
        responsavel_externo: '84',
      }),
    } as any;
    const sendAgendaAutomatizationUseCase = {
      execute: jest.fn(),
    } as any;

    const service = new AgendaService(
      sendAgendaAutomatizationUseCase,
      getPastaIILEXUseCase,
    );

    const processo = makeProcesso();
    const result = await service.getPastaIILEX(processo);

    expect(getPastaIILEXUseCase.execute).toHaveBeenCalledWith(processo);
    expect(result).toEqual({
      pasta_iilex: 'P-1',
      responsavel_externo: '84',
    });
  });

  it('converte PastaIILEXNotFoundError em BadRequestException', async () => {
    const getPastaIILEXUseCase = {
      execute: jest.fn().mockRejectedValue(new PastaIILEXNotFoundError('123')),
    } as any;
    const sendAgendaAutomatizationUseCase = {
      execute: jest.fn(),
    } as any;

    const service = new AgendaService(
      sendAgendaAutomatizationUseCase,
      getPastaIILEXUseCase,
    );

    await expect(service.getPastaIILEX(makeProcesso())).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('delega sendAgendaAutomatization para o use-case', async () => {
    const getPastaIILEXUseCase = { execute: jest.fn() } as any;
    const sendAgendaAutomatizationUseCase = {
      execute: jest.fn().mockResolvedValue(undefined),
    } as any;

    const service = new AgendaService(
      sendAgendaAutomatizationUseCase,
      getPastaIILEXUseCase,
    );

    const processo = makeProcesso();
    await service.sendAgendaAutomatization(10, processo);

    expect(sendAgendaAutomatizationUseCase.execute).toHaveBeenCalledWith({
      idprocesso: '10',
      processo,
    });
  });

  it('converte erros do envio em BadRequestException', async () => {
    const getPastaIILEXUseCase = { execute: jest.fn() } as any;
    const sendAgendaAutomatizationUseCase = {
      execute: jest.fn().mockRejectedValue(new Error('falha')),
    } as any;

    const service = new AgendaService(
      sendAgendaAutomatizationUseCase,
      getPastaIILEXUseCase,
    );

    await expect(
      service.sendAgendaAutomatization(10, makeProcesso()),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
