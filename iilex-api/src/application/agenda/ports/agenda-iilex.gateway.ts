import type { InsertInModuleResult } from '../../iilex/insercao-modulo/ports/insert-in-module.gateway';
import type {
  InsertAgendaInput,
  PastaIILEXGatewayResult,
  ProcessoAgendaInput,
} from '../dtos/agenda.dtos';

export interface AgendaIilexGateway {
  queryPastaIILEX(
    processo: ProcessoAgendaInput,
  ): Promise<PastaIILEXGatewayResult | null>;
  insertAgenda(input: InsertAgendaInput): Promise<InsertInModuleResult>;
}
