import type { ProcessoApiData } from '../../../domain/processo/processo.interface';

export interface AgendaConfig {
  idtabaux2: string;
  idtabaux16?: string;
  nome: string;
}

export type ProcessoAgendaInput = Pick<
  ProcessoApiData,
  'texto1' | 'idtabaux2' | 'idtabaux16'
>;

export interface PastaIILEXGatewayResult {
  pasta_iilex: string;
  responsavel_externo?: string | null;
}

export interface PastaIILEXOutput {
  pasta_iilex: string;
  responsavel_externo: string;
}

export interface SendAgendaAutomatizationInput {
  idprocesso: string;
  processo: ProcessoApiData;
}

export interface InsertAgendaInput {
  pastaIilex: PastaIILEXOutput;
  idprocesso: string;
  processo: ProcessoApiData;
  isTrabalhista: boolean;
}
