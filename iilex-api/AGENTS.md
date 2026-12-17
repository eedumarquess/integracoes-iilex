# iilex-api — Regras para o agente

## Idioma

Português (Brasil).

## Contrato de mudança (pré-requisito)

Antes de qualquer alteração de feature, **preencher ou referenciar** o template de change request: [docs/templates/change-request.md](docs/templates/change-request.md).

## NÃO FAZER (Clean Architecture)

Regras obrigatórias. Não são sugestões.

- **UseCase** não importa infraestrutura nem framework; apenas portas (interfaces).
- **Controller** não contém regra de negócio; apenas validação de entrada e delegação.
- **Ports** ficam na camada de aplicação (`src/application/`); definem contratos, não implementações.
- **Adapters** ficam na infraestrutura (`src/infrastructure/`); implementam portas.
- **Proibido** usar `axios`, `fs`, `path` ou libs HTTP/IO diretamente dentro de use-cases; usar apenas portas injetadas.
- **Logs** devem usar abstrações (ports) injetadas; não usar `console` ou logger concreto no use-case.

## Refatoração em Clean Architecture

O projeto está em refatoração para **Clean Architecture**. Respeitar as camadas:

- **Domain** (`src/domain/`): entidades, enums, regras puras; sem dependências de frameworks.
- **Application** (`src/application/`): use-cases e portas (interfaces); orquestração e regras de aplicação.
- **Infrastructure** (`src/infrastructure/`): adapters, gateways, repositórios; implementações concretas das portas.
- **Modules** (`src/modules/`): facades NestJS que delegam para use-cases; controllers finos e services como facade quando aplicável.

Referências: `docs/cadastro_clean_architecture.md`, `docs/refatoracao-iilex-por-camadas.md`.

## Diff Budget (controle de impacto)

- **Máximo por iteração/PR**: 15 arquivos **ou** 400 linhas modificadas (adições + remoções).
- Se o limite for ultrapassado: **dividir em múltiplas PRs**.
- **Nunca** fazer refactors grandes (muitos arquivos/linhas) sem solicitação explícita.

## Git worktree

Qualquer alteração deve ser implementada em um **git worktree** (branch de trabalho em worktree separado), não diretamente na branch principal no clone principal.

Fluxo sugerido:

1. Criar worktree para a feature: `git worktree add ../integracoes-iilex-feature -b nome-da-feature`
2. Fazer as alterações no worktree.
3. Abrir PR a partir desse worktree (push da branch e abertura do PR).

## Código

- **TypeScript**: uso estrito; evitar `any` quando possível.
- **Lint/format**: seguir `.eslintrc.js` e `.prettierrc`. Rodar `npm run lint` e `npm run format` antes de commitar.
- **Use-cases**: injeção via portas (tokens em `src/application/ports/tokens`); erros de negócio no use-case; gateways apenas como adapters, sem lógica de negócio.
- **Controllers**: validar DTOs, retornar status HTTP adequados, não expor detalhes internos em mensagens de erro.

## Testes como regra

- **Bugfix**: incluir teste que reproduz o bug (e passa após o fix).
- **Feature**: incluir teste mínimo de contrato ou integração quando aplicável.
- **Nunca** entregar código novo sem evidência de teste quando for aplicável (ex.: use-cases e serviços-facade).
- Specs ao lado do código ou em `tests/` do módulo (ex.: `src/modules/cadastro/tests/`).
- Rodar `npm test` (e `npm run test:cov` quando aplicável) antes de commitar; não quebrar testes existentes.

## Padrão de commits do agente

- Convenção obrigatória: prefixos **feat:**, **fix:**, **test:**, **refactor:**, **docs:** (e equivalentes em português se o projeto adotar).
- Commits **pequenos**; cada commit deve **compilar e passar testes**; facilitar rollback e revisão humana.

## Runners canônicos

O agente deve **sempre preferir** os comandos padronizados:

- **`npm run verify`** — lint + test + typecheck (comando principal antes de concluir).
- **`npm run test:changed`** — testes apenas dos arquivos alterados (quando disponível); senão usar `npm test`.
- **`npm run e2e:smoke`** — smoke E2E (quando disponível); senão, smoke manual: subir a app e bater em 1 endpoint.

A CI (GitHub Actions) já cobre lint, test e build no PR.

## Checklists obrigatórios ao final da rodada

Antes de dar por concluído, rodar e garantir:

1. **Lint** — `npm run lint`
2. **Test** — `npm test`
3. **Typecheck** — `tsc --noEmit` ou `npm run verify`
4. **Smoke** — subir a app e bater em 1 endpoint ou executar 1 job crítico

O agente deve: **colar o output relevante** ou **resumir erros encontrados e corrigi-los** antes de concluir.

## Política "não adivinhar"

Se houver **dependência externa** (API externa, schema, regra de cliente ou contrato), o agente deve **parar** e solicitar **evidência concreta** (payload, print, exemplo ou link interno).

A execução **não** deve continuar sem essa evidência.

## Lint

Garantir que `npm run lint` passa; corrigir erros e warnings de ESLint/Prettier.
