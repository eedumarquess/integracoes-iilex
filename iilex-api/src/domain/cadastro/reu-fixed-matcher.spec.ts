import { ReuFixedMatcher } from './reu-fixed-matcher';
import { ReuFixedRule } from './reu-fixed-rule';

const regrasMinimas: ReuFixedRule[] = [
  {
    palavrasChave: ['ACME SOCIEDADE', 'ACME SOCIEDADE DE CREDITO DIRETO'],
    id: '1002',
    idDev: '9002',
  },
  {
    palavrasChave: ['EMPRESA ALFA PREVIDENCIA'],
    id: '1001',
    idDev: '9001',
  },
];

describe('ReuFixedMatcher', () => {
  let matcher: ReuFixedMatcher;

  beforeEach(() => {
    matcher = new ReuFixedMatcher(regrasMinimas);
  });

  describe('normalizarTexto', () => {
    it('remove acentos e deixa maiúsculo', () => {
      expect(matcher.normalizarTexto('São Paulo')).toBe('SAO PAULO');
      expect(matcher.normalizarTexto('Crédito')).toBe('CREDITO');
    });

    it('remove caracteres não alfanuméricos exceto espaço', () => {
      expect(matcher.normalizarTexto('ACME - SOCIEDADE')).toBe(
        'ACME SOCIEDADE',
      );
    });
  });

  describe('findMatchedRules', () => {
    it('retorna regras que bateram nos nomes', () => {
      const nomes = ['ACME SOCIEDADE DE CREDITO DIRETO'];
      const result = matcher.findMatchedRules(nomes);

      expect(result.matchedRules.size).toBe(1);
      expect(result.matchedRules.get('1002')).toEqual({
        id: '1002',
        idDev: '9002',
      });
      expect(result.reuFixoNomes.has('ACME SOCIEDADE DE CREDITO DIRETO')).toBe(
        true,
      );
      expect(
        result.fixedNormalizedNames.has('ACME SOCIEDADE DE CREDITO DIRETO'),
      ).toBe(true);
      expect(result.matchedRuleIdToNome.get('1002')).toBe(
        'ACME SOCIEDADE DE CREDITO DIRETO',
      );
    });

    it('não retorna regra quando nome não bate', () => {
      const result = matcher.findMatchedRules(['João Silva Ltda']);

      expect(result.matchedRules.size).toBe(0);
      expect(result.reuFixoNomes.size).toBe(0);
      expect(result.fixedNormalizedNames.size).toBe(0);
    });

    it('considera variação com acento e pontuação', () => {
      const result = matcher.findMatchedRules([
        'Acme Sociedade de Crédito Direto',
      ]);

      expect(result.matchedRules.size).toBe(1);
      expect(result.reuFixoNomes.size).toBe(1);
      expect(
        result.fixedNormalizedNames.has('ACME SOCIEDADE DE CREDITO DIRETO'),
      ).toBe(true);
    });

    it('múltiplos nomes: só inclui regras uma vez', () => {
      const nomes = [
        'ACME SOCIEDADE DE CREDITO DIRETO',
        'Outra ACME SOCIEDADE DE CREDITO',
      ];
      const result = matcher.findMatchedRules(nomes);

      expect(result.matchedRules.size).toBe(1);
      expect(result.reuFixoNomes.size).toBe(2);
    });

    it('múltiplas regras batendo', () => {
      const nomes = [
        'ACME SOCIEDADE DE CREDITO DIRETO',
        'EMPRESA ALFA PREVIDENCIA S/A',
      ];
      const result = matcher.findMatchedRules(nomes);

      expect(result.matchedRules.size).toBe(2);
      expect(result.matchedRules.has('1002')).toBe(true);
      expect(result.matchedRules.has('1001')).toBe(true);
      expect(result.reuFixoNomes.size).toBe(2);
    });
  });

  describe('isNomeReuFixo', () => {
    it('retorna true quando nome bate em alguma regra', () => {
      expect(matcher.isNomeReuFixo('ACME SOCIEDADE DE CREDITO DIRETO')).toBe(
        true,
      );
    });

    it('retorna true quando nome normalizado bate (espaços/acentos diferentes)', () => {
      expect(
        matcher.isNomeReuFixo('Acme  Sociedade  de  Crédito  Direto'),
      ).toBe(true);
    });

    it('retorna false quando nome não bate', () => {
      expect(matcher.isNomeReuFixo('Empresa XYZ')).toBe(false);
    });
  });
});
