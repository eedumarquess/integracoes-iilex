import { Inject, Injectable } from '@nestjs/common';
import { IReuFixedMatcherPort } from '../../application/cadastro/ports/reu-fixed-matcher.port';
import { IReuFixedRulesPort } from '../../application/cadastro/ports/reu-fixed-rules.port';
import { REU_FIXED_RULES_PORT } from '../../application/ports/tokens';
import { ReuFixedMatcher } from '../../domain/cadastro/reu-fixed-matcher';

@Injectable()
export class ReuFixedMatcherAdapter implements IReuFixedMatcherPort {
  private readonly matcher: ReuFixedMatcher;

  constructor(
    @Inject(REU_FIXED_RULES_PORT)
    reuFixedRulesPort: IReuFixedRulesPort,
  ) {
    this.matcher = new ReuFixedMatcher(reuFixedRulesPort.getRules());
  }

  findMatchedRules(nomes: string[]) {
    return this.matcher.findMatchedRules(nomes);
  }

  normalizarTexto(texto: string): string {
    return this.matcher.normalizarTexto(texto);
  }
}
