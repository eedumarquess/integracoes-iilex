import { FindMatchedRulesResult } from '../../../domain/cadastro/reu-fixed-matcher';

export interface IReuFixedMatcherPort {
  findMatchedRules(nomes: string[]): FindMatchedRulesResult;
  normalizarTexto(texto: string): string;
}
