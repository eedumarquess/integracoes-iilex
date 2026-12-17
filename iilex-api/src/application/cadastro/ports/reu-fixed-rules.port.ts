import { ReuFixedRule } from '../../../domain/cadastro/reu-fixed-rule';

export interface IReuFixedRulesPort {
  getRules(): ReuFixedRule[];
}
