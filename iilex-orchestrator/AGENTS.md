# iilex-orchestrator — Regras para o agente

## Idioma

Português (Brasil).

## Refatoração futura

O projeto **ainda será refatorado** para melhores práticas (estrutura, testes, lint). Ao propor ou implementar mudanças, favorecer padrões que facilitem essa refatoração:

- Evitar lógica de negócio em controllers.
- Separar responsabilidades (serviços, repositórios, DTOs).

## Código

- **TypeScript**: preferir tipagem explícita.
- **Estrutura**: manter a organização atual (ver `README.md`):
  - `controllers/` — endpoints NestJS
  - `services/` — regras e orquestração
  - `repositories/` — acesso a dados
  - `bullmq/` — producers e processors (filas)
  - `common/` — DTOs e interfaces
- **Boas práticas**: funções pequenas e focadas, tratamento de erros explícito, uso de DTOs/interfaces em `src/common/`.

## Testagem

O projeto ainda **não possui Jest** (ou outro runner) configurado. Ao adicionar funcionalidades:

- Documentar o comportamento esperado.
- Quando possível, indicar onde testes unitários ou de integração seriam úteis para a futura refatoração.

## Lint

Não há ESLint no `package.json` hoje. Ao editar código:

- Seguir estilo consistente (aspas, ponto e vírgula, indentação).
- Considerar que a inclusão de ESLint e Prettier está prevista na refatoração.
