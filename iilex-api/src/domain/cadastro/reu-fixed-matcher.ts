import { ReuFixedRule } from './reu-fixed-rule';

export interface FindMatchedRulesResult {
  matchedRules: Map<string, { id: string; idDev?: string }>;
  reuFixoNomes: Set<string>;
  /** Nomes normalizados dos réus fixos (para comparação à prova de acentos/espaços). */
  fixedNormalizedNames: Set<string>;
  /** Primeiro nome que bateu em cada regra (para logging). */
  matchedRuleIdToNome: Map<string, string>;
}

/**
 * Classe pura que identifica réus fixos por palavras-chave nos nomes.
 * Não acessa ambiente nem I/O; a escolha entre id e idDev fica no use case.
 */
export class ReuFixedMatcher {
  constructor(private readonly rules: ReuFixedRule[]) {}

  /**
   * Normaliza texto para comparação (remove acentos, pontuação, maiúsculas).
   */
  normalizarTexto(texto: string): string {
    return texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9 ]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toUpperCase();
  }

  /**
   * Dada uma lista de nomes, retorna as regras que bateram e o conjunto de nomes que são réu fixo.
   */
  findMatchedRules(nomes: string[]): FindMatchedRulesResult {
    const matchedRules = new Map<string, { id: string; idDev?: string }>();
    const reuFixoNomes = new Set<string>();
    const fixedNormalizedNames = new Set<string>();
    const matchedRuleIdToNome = new Map<string, string>();

    for (const nome of nomes) {
      const nomeNormalizado = this.normalizarTexto(nome);

      for (const rule of this.rules) {
        const encontrou = rule.palavrasChave.some((chave) => {
          const chaveNormalizada = this.normalizarTexto(chave);
          return nomeNormalizado.includes(chaveNormalizada);
        });

        if (encontrou) {
          reuFixoNomes.add(nome);
          fixedNormalizedNames.add(nomeNormalizado);
          if (!matchedRules.has(rule.id)) {
            matchedRules.set(rule.id, { id: rule.id, idDev: rule.idDev });
            matchedRuleIdToNome.set(rule.id, nome);
          }
        }
      }
    }

    return {
      matchedRules,
      reuFixoNomes,
      fixedNormalizedNames,
      matchedRuleIdToNome,
    };
  }

  /**
   * Verifica se um nome corresponde a algum réu fixo.
   */
  isNomeReuFixo(nome: string): boolean {
    const { fixedNormalizedNames } = this.findMatchedRules([nome]);
    return fixedNormalizedNames.has(this.normalizarTexto(nome));
  }
}
