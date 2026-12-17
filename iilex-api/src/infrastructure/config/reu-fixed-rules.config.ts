import { IReuFixedRulesPort } from '../../application/cadastro/ports/reu-fixed-rules.port';
import { ReuFixedRule } from '../../domain/cadastro/reu-fixed-rule';

const REUS_FIXOS_DEFAULT: ReuFixedRule[] = [
  {
    palavrasChave: ['ACME HOMONIMOS', 'HOMONIMOS'],
    id: '1005',
    idDev: '1005',
  },
  {
    palavrasChave: ['EMPRESA ALFA PREVIDENCIA', 'EMPRESA ALFA - PREVIDENCIA', 'EMPRESA ALFA'],
    id: '1001',
    idDev: '9001',
  },
  {
    palavrasChave: [
      'ACME SOCIEDADE',
      'ACME SOCIEDADE DE CREDITO',
      'ACME SOCIEDADE DE CREDITO DIRETO',
    ],
    id: '1002',
    idDev: '9002',
  },
  {
    palavrasChave: ['EMPRESA GAMA', 'EMPRESA BETA SEGUROS', 'EMPRESA BETA'],
    id: '1003',
  },
  {
    palavrasChave: ['ACME IP', 'ACME GESTAO'],
    id: '1004',
  },
];

export class ReuFixedRulesFromConfigAdapter implements IReuFixedRulesPort {
  getRules(): ReuFixedRule[] {
    return REUS_FIXOS_DEFAULT;
  }
}
