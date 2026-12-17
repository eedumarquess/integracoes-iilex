import { Inject, Injectable } from '@nestjs/common';
import type { IEnvironmentPort } from '../../application/cadastro/ports/environment.port';
import type { AgendaIilexGateway } from '../../application/agenda/ports/agenda-iilex.gateway';
import type {
  InsertAgendaInput,
  PastaIILEXGatewayResult,
  ProcessoAgendaInput,
} from '../../application/agenda/dtos/agenda.dtos';
import type { InsertInModuleResult } from '../../application/iilex/insercao-modulo/ports/insert-in-module.gateway';
import { InsertInModuleUseCase } from '../../application/iilex/insercao-modulo/use-cases/insert-in-module.use-case';
import { QueryModulesAndSubmodulesUseCase } from '../../application/iilex/modulo/use-cases/query-modules-and-submodules.use-case';
import { ENVIRONMENT_PORT } from '../../application/ports/tokens';

@Injectable()
export class AgendaIilexAdapter implements AgendaIilexGateway {
  private static readonly STATUS_PENDENTE = '79';
  private static readonly AGRUPAMENTO_PRAZO = '3';
  private static readonly TIPO_COMPROMISSO = '37';
  private static readonly TIPO_COMPROMISSO_TRABALHISTA = '38';
  private static readonly DIAS_PRAZO = 1;
  private static readonly DIAS_PRAZO_TRABALHISTA = 1;
  private static readonly USUARIO_RESPONSAVEL = '25';
  private static readonly USUARIO_CADASTRO_PROD = '51';
  private static readonly USUARIO_CADASTRO_DEV = '41';

  constructor(
    private readonly queryModulesAndSubmodules: QueryModulesAndSubmodulesUseCase,
    private readonly insertInModule: InsertInModuleUseCase,
    @Inject(ENVIRONMENT_PORT)
    private readonly environment: IEnvironmentPort,
  ) {}

  async queryPastaIILEX(
    processo: ProcessoAgendaInput,
  ): Promise<PastaIILEXGatewayResult | null> {
    const resultado = await this.queryModulesAndSubmodules.execute({
      module: 1,
      params: { texto1: `"${processo.texto1}"` },
    });

    const registro = resultado?.registros?.registro?.[0];

    if (!registro?.Pasta_iiLex) {
      return null;
    }

    const responsavelExterno =
      registro?.['Responsável_Externo'] ??
      registro?.['Responsavel_Externo'] ??
      null;

    return {
      pasta_iilex: registro.Pasta_iiLex,
      responsavel_externo: responsavelExterno,
    };
  }

  async insertAgenda(input: InsertAgendaInput): Promise<InsertInModuleResult> {
    const params = this.buildAgendaParams(input);

    return this.insertInModule.execute({
      module: 'Agenda',
      params: params as unknown as Record<string, unknown>,
    });
  }

  private buildAgendaParams(input: InsertAgendaInput) {
    const { pastaIilex, idprocesso, processo, isTrabalhista } = input;
    const dataAtual = new Date().toISOString().substring(0, 10);

    const dataPrazo = isTrabalhista
      ? this.calcularDataPrazo(AgendaIilexAdapter.DIAS_PRAZO_TRABALHISTA)
      : this.calcularDataPrazo(AgendaIilexAdapter.DIAS_PRAZO);

    const tipoAgenda = isTrabalhista
      ? AgendaIilexAdapter.TIPO_COMPROMISSO_TRABALHISTA
      : AgendaIilexAdapter.TIPO_COMPROMISSO;

    const usuarioResponsavel =
      tipoAgenda === AgendaIilexAdapter.TIPO_COMPROMISSO
        ? AgendaIilexAdapter.USUARIO_RESPONSAVEL
        : pastaIilex.responsavel_externo;

    return {
      idmodulotabelaprocesso1: '1',
      idprocesso1: idprocesso,
      texto3: pastaIilex.pasta_iilex,
      texto10: processo.texto1 || '',
      idpessoa1: processo.idpessoa1 || '',
      idpessoa2: processo.idpessoa2 || '',
      idestado1: processo.idestado1 || '',
      idcidade1: processo.idcidade1 || '',
      idtabaux16: processo.idtabaux16 || '',
      idtabaux2: processo.idtabaux2 || '',
      idtabaux6: processo.idtabaux6 || '',
      texto4: processo.texto4 || '',
      data1: dataPrazo,
      data3: '',
      data4: dataAtual,
      idusuario1: usuarioResponsavel,
      idusuario4: this.getUsuarioCadastroPorAmbiente(),
      opcao1: 'N',
      idtabaux1: AgendaIilexAdapter.STATUS_PENDENTE,
      idtabaux30: AgendaIilexAdapter.AGRUPAMENTO_PRAZO,
      idtipoagenda1: tipoAgenda,
    };
  }

  private getUsuarioCadastroPorAmbiente(): string {
    return this.environment.isProd()
      ? AgendaIilexAdapter.USUARIO_CADASTRO_PROD
      : AgendaIilexAdapter.USUARIO_CADASTRO_DEV;
  }

  private calcularDataPrazo(diasAdicionais: number): string {
    const dataAtual = new Date();
    const dataPrazo = new Date(dataAtual);

    dataPrazo.setDate(dataPrazo.getDate() + diasAdicionais);

    const diaSemana = dataPrazo.getDay();
    if (diaSemana === 0) {
      dataPrazo.setDate(dataPrazo.getDate() + 1);
    } else if (diaSemana === 6) {
      dataPrazo.setDate(dataPrazo.getDate() + 2);
    }

    return dataPrazo.toISOString().substring(0, 10);
  }
}
