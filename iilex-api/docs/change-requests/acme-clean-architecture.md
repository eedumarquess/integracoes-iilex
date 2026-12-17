# Change Request — Refatoracao Acme Clean Architecture

> Uso: documento obrigatorio antes de alterar feature (AGENTS.md).

---

## Metadados (opcional)

| Campo | Valor |
| --- | --- |
| Branch/worktree | docs/acme-clean-architecture-plan |
| Ticket/issue | N/A |
| Responsavel | Codex |

---

## Objetivo

Uma frase: refatorar o modulo Acme para Clean Architecture, mantendo AcmeService como facade.

---

## Escopo

### O que entra

- Criacao de estrutura application/acme (dtos, errors, ports).
- Definicao de tokens para portas do Acme.
- Criacao do SendDocumentToIilexUseCase com orquestracao completa do fluxo Acme.
- Criacao de adapters em infrastructure/acme para lock, config, cadastro, iilex, citacao, vinculado e agenda.
- Refatoracao do AcmeService para facade.
- Ajustes no AcmeModule para wiring por portas e use-case.
- Ajustes de modulos auxiliares para exportar providers necessarios.
- Testes unitarios do use-case e do facade.

### O que NAO entra

- Alteracoes no contrato dos endpoints Acme.
- Mudancas de contrato de API externa.

---

## Arquivos provaveis

- iilex-api/src/application/acme/dtos/*
- iilex-api/src/application/acme/errors/*
- iilex-api/src/application/acme/ports/*
- iilex-api/src/application/acme/use-cases/send-document-to-iilex.use-case.ts
- iilex-api/src/application/acme/use-cases/send-document-to-iilex.use-case.spec.ts
- iilex-api/src/application/ports/tokens.ts
- iilex-api/src/infrastructure/acme/*
- iilex-api/src/modules/acme/acme.service.ts
- iilex-api/src/modules/acme/acme.module.ts
- iilex-api/src/modules/acme/tests/acme.service.spec.ts

---

## Regras de negocio

- Use-cases nao dependem de infra/framework, apenas de portas.
- AcmeService permanece como facade Nest.

---

## Criterios de pronto (Definition of Done)

- [x] Estrutura application/acme criada com dtos/errors/ports.
- [x] Tokens adicionados em tokens.ts.
- [x] Use-case SendDocumentToIilexUseCase criado com orquestracao completa.
- [x] Adapters de infraestrutura do Acme criados e registrados no module.
- [x] AcmeService convertido para facade e conectado ao use-case.
- [x] Testes unitarios do use-case e facade atualizados.

---

## Riscos e restricoes

- Nao alterar o contrato do endpoint /acme.
- Evitar refatoracao ampla fora do diff budget.

---

## Dependencias externas (se houver)

- API/servico: N/A
- Evidencia: N/A

---

## Rollback (opcional)

- Reverter commit da branch docs/acme-clean-architecture-plan.
