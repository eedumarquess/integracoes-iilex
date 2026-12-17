# Change Request — Clean Architecture Agenda

> **Uso:** Preenchido conforme [AGENTS.md](../../AGENTS.md). Execução por etapas respeitando diff budget.

---

## Metadados (opcional)

| Campo | Valor |
| --- | --- |
| Branch/worktree | `refactor/agenda-clean-architecture` |
| Ticket/issue | — |
| Responsável | — |

---

## Objetivo

**Uma frase:** converter o módulo Agenda para Clean Architecture, com portas e use-cases em `application/agenda`, adapter em `infrastructure` e `AgendaService` como facade, mantendo contratos atuais.

---

## Escopo

### O que entra

- Criar portas, DTOs e use-cases do domínio `agenda` em `src/application/agenda/`.
- Adicionar testes unitários mínimos para os use-cases.
- Preparar adapter de infraestrutura e wiring no `ApplicationModule` (se couber no diff budget da iteração).

### O que NÃO entra

- Alterações de contrato do `AgendaService` consumido pelo `AcmeService`.
- Mudanças em migrations/banco de dados.
- Refactors não relacionados ao módulo Agenda.

---

## Arquivos prováveis

- `src/application/agenda/dtos/*`
- `src/application/agenda/ports/*`
- `src/application/agenda/use-cases/*`
- `src/application/agenda/errors/*`
- `src/application/agenda/domain/*`
- `src/infrastructure/agenda/*`
- `src/application/ports/tokens.ts`
- `src/application/application.module.ts`
- `src/modules/agenda/*`

---

## Regras de negócio

- `getPastaIILEX` deve buscar módulo 1 por `texto1` e lançar erro quando `Pasta_iiLex` não existir.
- Mapeamento de responsável: `idtabaux2` 12/13 → `84`; `danielle.batista` → `26`; `maria.chave` → `84`; `carina.rech` → `75`; `pedro.vaz` → `25`.
- `sendAgendaAutomatization` deve identificar configuração por `idtabaux2` + `idtabaux16` e **não** lançar erro quando não houver config.
- Processos trabalhistas enviam 1 agenda; demais enviam 2 agendas (tipo 37 e 38).

---

## Critérios de pronto (Definition of Done)

- [ ] Clean Architecture respeitada (use-case sem infra; facade sem regra de negócio).
- [ ] Inclui testes unitários mínimos para os use-cases criados.
- [ ] `npm run verify` passa (lint + test + typecheck).
- [ ] Nenhuma alteração em migrations.
- [ ] Change request revisado e alinhado com o escopo.

---

## Riscos e restrições

- Não alterar o contrato público do `AgendaService` e do `AcmeService`.
- Não alterar integrações externas sem evidência concreta.
- Evitar mudanças fora do módulo Agenda.

---

## Dependências externas (se houver)

- **Sem dependências externas novas**.

---

## Rollback (opcional)

- Reverter commits da branch `refactor/agenda-clean-architecture`.
