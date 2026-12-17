import { Test, TestingModule } from '@nestjs/testing';
import { IilexService } from '../iilex.service';
import { DatabaseLoggerService } from '../../../infrastructure/logging/databaseLogger.service';
import { InsertInModuleUseCase } from '../../../application/iilex/insercao-modulo/use-cases/insert-in-module.use-case';
import { SendHistoricoUseCase } from '../../../application/iilex/historico/use-cases/send-historico.use-case';
import { GetInfoByConfigurationUseCase } from '../../../application/iilex/modulo/use-cases/get-info-by-configuration.use-case';
import { SendDocumentUseCase } from '../../../application/iilex/documento/use-cases/send-document.use-case';
import { PROCESSO_ERRO_PORT } from '../../../application/ports/tokens';
import { QueryModulesUseCase } from '../../../application/iilex/modulo/use-cases/query-modules.use-case';
import { QueryFieldsAndSettingsUseCase } from '../../../application/iilex/modulo/use-cases/query-fields-and-settings.use-case';
import { QueryModulesAndSubmodulesUseCase } from '../../../application/iilex/modulo/use-cases/query-modules-and-submodules.use-case';
import { QueryModulesAndSubmodulesForV2UseCase } from '../../../application/iilex/modulo/use-cases/query-modules-and-submodules-for-v2.use-case';
import { QueryMovementsUseCase } from '../../../application/iilex/movimento/use-cases/query-movements.use-case';
import { QueryPublicationsUseCase } from '../../../application/iilex/publicacao/use-cases/query-publications.use-case';
import { ReadPublicationUseCase } from '../../../application/iilex/publicacao/use-cases/read-publication.use-case';
import { VincularPedidoComProcessoUseCase } from '../../../application/iilex/pedido/use-cases/vincular-pedido-com-processo.use-case';
import { SendPedidosUseCase } from '../../../application/iilex/pedido/use-cases/send-pedidos.use-case';
import { SendPartesProcessuaisUseCase } from '../../../application/iilex/partes-processuais/use-cases/send-partes-processuais.use-case';
import { UpdateCurrentProcessUseCase } from '../../../application/iilex/processo/use-cases/update-current-process.use-case';
import { VerificarExistenciaProcessoUseCase } from '../../../application/iilex/processo/use-cases/verificar-existencia-processo.use-case';

const mockUseCase = () => ({ execute: jest.fn() });

describe('IilexService', () => {
  let service: IilexService;
  let insertInModuleExecute: jest.Mock;
  let sendDocumentExecute: jest.Mock;
  let processoErroMarcar: jest.Mock;

  beforeEach(async () => {
    insertInModuleExecute = jest.fn();
    sendDocumentExecute = jest.fn();
    processoErroMarcar = jest.fn();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IilexService,
        {
          provide: DatabaseLoggerService,
          useValue: {
            setContext: jest.fn(),
            log: jest.fn(),
            error: jest.fn(),
            debug: jest.fn(),
            verbose: jest.fn(),
          },
        },
        {
          provide: PROCESSO_ERRO_PORT,
          useValue: { marcarErroIilex: processoErroMarcar },
        },
        {
          provide: InsertInModuleUseCase,
          useValue: { execute: insertInModuleExecute },
        },
        {
          provide: SendHistoricoUseCase,
          useValue: mockUseCase(),
        },
        {
          provide: GetInfoByConfigurationUseCase,
          useValue: mockUseCase(),
        },
        {
          provide: SendDocumentUseCase,
          useValue: { execute: sendDocumentExecute },
        },
        { provide: QueryModulesUseCase, useValue: mockUseCase() },
        { provide: QueryFieldsAndSettingsUseCase, useValue: mockUseCase() },
        { provide: QueryModulesAndSubmodulesUseCase, useValue: mockUseCase() },
        {
          provide: QueryModulesAndSubmodulesForV2UseCase,
          useValue: mockUseCase(),
        },
        { provide: QueryMovementsUseCase, useValue: mockUseCase() },
        { provide: QueryPublicationsUseCase, useValue: mockUseCase() },
        { provide: ReadPublicationUseCase, useValue: mockUseCase() },
        { provide: VincularPedidoComProcessoUseCase, useValue: mockUseCase() },
        { provide: SendPedidosUseCase, useValue: mockUseCase() },
        { provide: SendPartesProcessuaisUseCase, useValue: mockUseCase() },
        { provide: UpdateCurrentProcessUseCase, useValue: mockUseCase() },
        {
          provide: VerificarExistenciaProcessoUseCase,
          useValue: mockUseCase(),
        },
      ],
    }).compile();

    service = module.get<IilexService>(IilexService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('calls processoErro.marcarErroIilex when insertInModule fails and idDocumento is provided', async () => {
    insertInModuleExecute.mockRejectedValue(new Error('boom'));

    await expect(
      service.insertInModule({
        module: 1,
        params: { campo: 'valor' },
        idDocumento: 'doc-123',
      }),
    ).rejects.toThrow('boom');

    expect(processoErroMarcar).toHaveBeenCalledWith('doc-123');
  });

  it('calls processoErro.marcarErroIilex when sendDocument fails and idDocumento is provided', async () => {
    sendDocumentExecute.mockRejectedValue(new Error('upload failed'));

    await expect(
      service.sendDocument(
        { idprocesso: 1, idhistorico: 10 },
        '/tmp/file.pdf',
        'doc-456',
      ),
    ).rejects.toThrow('upload failed');

    expect(processoErroMarcar).toHaveBeenCalledWith('doc-456');
  });
});
