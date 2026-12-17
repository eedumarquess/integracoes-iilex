# Change Request — [Nome da feature ou alteração]

> **Uso:** Preencher ou referenciar este documento antes de alterações de feature. Obrigatório conforme [AGENTS.md](../../AGENTS.md). Copie o template no worktree da feature ou mantenha um link para este arquivo.

---

## Metadados (opcional)

| Campo        | Valor |
| ------------ | ----- |
| Branch/worktree | ex.: `feature/xyz` |
| Ticket/issue | ex.: JIRA-123 ou link |
| Responsável  |       |

---

## Objetivo

**Uma frase:** o que esta alteração entrega e para quem.

Ex.: "Permitir que o cadastro de advogado aceite OAB no formato XX.YYY-Z e normalize antes de enviar ao IILEX."

---

## Escopo

### O que entra

- Itens incluídos nesta PR/iteração (bullets objetivos).
- Ex.: "Novo use-case CadastrarAdvogadoUseCase; porta IAdvogadoGateway; adapter em infrastructure."

### O que NÃO entra

- Limites explícitos para evitar escopo creep.
- Ex.: "Não alterar fluxo de citação; não mudar contrato do endpoint /acme/test."

---

## Arquivos prováveis

Lista curta de paths (domain, application, infrastructure, modules) que serão criados ou alterados.

- `src/application/.../cadastrar-advogado.use-case.ts`
- `src/application/.../ports/advogado.gateway.ts`
- `src/infrastructure/.../advogado.gateway.adapter.ts`
- `src/modules/cadastro/...`

---

## Regras de negócio

- Regra 1 (bullets curtos e testáveis quando possível).
- Regra 2.
- Ex.: "OAB deve ser normalizada para XX.YYY-Z antes de chamar a API externa."

---

## Critérios de pronto (Definition of Done)

- [ ] Código segue Clean Architecture (use-case sem infra; controller sem regra de negócio).
- [ ] Inclui testes? **Sim** / Não — se sim: unitário para use-case ou adapter crítico; bugfix com teste que reproduz o bug.
- [ ] `npm run verify` passa (lint + test + typecheck).
- [ ] Nenhuma alteração em migrations sem solicitação explícita (ou documentar exceção).
- [ ] Change request revisado e alinhado com o escopo acordado.

---

## Riscos e restrições

O que **não** deve ser alterado ou condições que exigem cuidado.

- Ex.: "Não tocar em migrations existentes." / "Não mudar a porta IILEX_API_PORT." / "Endpoint X é consumido por serviço Y — manter contrato."

---

## Dependências externas (se houver)

Se a alteração depender de API externa, schema ou contrato de terceiro: **anexar evidência** (payload, exemplo, link). Não prosseguir sem ela (política "não adivinhar" em [AGENTS.md](../../AGENTS.md)).

- API/serviço:
- Evidência (link ou anexo):

---

## Rollback (opcional)

Em caso de problema em produção, o que reverter ou qual feature flag desligar.

- Ex.: "Reverter commit da branch feature/xyz; sem mudança de banco."
