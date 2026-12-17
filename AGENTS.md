# Regras gerais do repositório integracoes-iilex

## Idioma

Responder e documentar em **português (Brasil)**.

## Branch padrão

A branch padrão do repositório é **main**. PRs são abertos contra `main` e a CI roda nessa base.

## Instrução geral (obrigatória)

Ao trabalhar em um projeto do monorepo, **leia antes** o **AGENTS.md** específico do domínio:

- `iilex-api/AGENTS.md`
- `iilex-orchestrator/AGENTS.md`

## Regra obrigatória antes de alterar

Antes de alterar qualquer coisa, **liste**:

- **Módulos envolvidos**
- **Fluxos impactados**
- **Arquivos centrais**
- **Onde vão os testes** (criação ou ajuste)

**Não prossiga** sem esse mapeamento.

## Escopo do monorepo

O repositório contém dois projetos:

- **iilex-api** — API de integração Acme/IILEX
- **iilex-orchestrator** — Microserviço de orquestração (citações e processos vinculados)

## Convenções gerais

- **Commits**: em português; títulos concisos e com verbo no imperativo (ex.: "Adiciona validação de NPU", "Corrige mapeamento de status").
- **Secrets**: não commitar chaves, senhas ou tokens. Usar `.env` e variáveis de ambiente; manter `env.example` (ou equivalente) atualizado em cada projeto.

## Revisão e ferramentas

O repositório usa CodeRabbit com:

- ESLint
- Gitleaks
- Hadolint
- YAMLLint
- Trivy

As alterações devem ser consistentes com essas checagens (lint limpo, sem vazamento de secrets, pipelines e imagens válidas).

## Coordenação com outros agentes

Este repo fica dentro de `C:\Users\eduar\Programacao`, onde outros agentes trabalham ao mesmo tempo. Antes de editar, siga `C:\Users\eduar\Programacao\docs\agents\coordenacao.md`: leia e atualize `C:\Users\eduar\Programacao\QUADRO.md` (tarefa em "Em andamento", cada mudança no log). Se algo estiver diferente do esperado, consulte o log do quadro e o `git log` antes de concluir; não reverta mudança de outro agente.
