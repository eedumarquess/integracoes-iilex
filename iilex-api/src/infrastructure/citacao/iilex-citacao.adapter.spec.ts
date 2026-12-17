import { IilexCitacaoAdapter } from './iilex-citacao.adapter';
import { IilexService } from '../../modules/iilex/iilex.service';

describe('IilexCitacaoAdapter', () => {
  let iilexService: jest.Mocked<IilexService>;
  let adapter: IilexCitacaoAdapter;

  beforeEach(() => {
    iilexService = {
      queryModulesAndSubmodules: jest.fn(),
      updateCurrentProcess: jest.fn(),
      sendHistorico: jest.fn(),
      getInfoByConfiguration: jest.fn(),
    } as any;
    adapter = new IilexCitacaoAdapter(iilexService);
  });

  describe('queryProcessByNpu', () => {
    it('retorna exists: false quando não há registros', async () => {
      iilexService.queryModulesAndSubmodules.mockResolvedValue({
        registros: null,
      });

      const result = await adapter.queryProcessByNpu('123');

      expect(result).toEqual({ exists: false });
    });

    it('retorna exists: false quando registro é array vazio', async () => {
      iilexService.queryModulesAndSubmodules.mockResolvedValue({
        registros: { registro: [] },
      });

      const result = await adapter.queryProcessByNpu('123');

      expect(result).toEqual({ exists: false });
    });

    it('retorna exists: true e idProcesso quando há registro com idregistro', async () => {
      iilexService.queryModulesAndSubmodules.mockResolvedValue({
        registros: { registro: [{ idregistro: '999' }] },
      });

      const result = await adapter.queryProcessByNpu('123');

      expect(result).toEqual({ exists: true, idProcesso: '999' });
    });

    it('lança quando exists seria true mas idregistro está ausente (contrato: idProcesso obrigatório)', async () => {
      iilexService.queryModulesAndSubmodules.mockResolvedValue({
        registros: { registro: [{ idregistro: null }] },
      });

      await expect(adapter.queryProcessByNpu('123')).rejects.toThrow(
        /exists=true mas idregistro ausente/,
      );
    });

    it('lança quando registro tem objeto sem idregistro', async () => {
      iilexService.queryModulesAndSubmodules.mockResolvedValue({
        registros: { registro: [{}] },
      });

      await expect(adapter.queryProcessByNpu('123')).rejects.toThrow(
        /exists=true mas idregistro ausente/,
      );
    });
  });

  describe('sendHistorico', () => {
    it('chama IilexService.sendHistorico com sourcePath recebido (caminho FS validado)', async () => {
      const sourcePath = '/FileServer/CARGA/CARGA_MANEGER/path/doc.pdf';
      iilexService.sendHistorico.mockResolvedValue(undefined);

      await adapter.sendHistorico(
        {
          Data_do_histórico: '2024-01-15',
          Data_do_Cadastro: '2024-01-15',
          Usuário_cadastro: '41',
          Descrição: 'Citação',
          Farol: '',
          Histórico: '',
          idprocesso: '999',
          tipoArquivoId: 2,
        },
        sourcePath,
      );

      expect(iilexService.sendHistorico).toHaveBeenCalledTimes(1);
      const [params, path] = iilexService.sendHistorico.mock.calls[0];
      expect(path).toBe(sourcePath);
      expect(params.idprocesso).toBe('999');
    });
  });
});
