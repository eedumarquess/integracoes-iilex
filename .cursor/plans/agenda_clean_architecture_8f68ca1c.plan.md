---
name: Agenda Clean Architecture
overview: "Converter o módulo agenda para Clean Architecture seguindo o padrão já usado em application/cadastro e application/citacao: portas e use-cases em application/agenda, adapter em infrastructure, AgendaService como facade em modules/agenda."
todos: []
isProject: false
---

# Plano: Conversão do módulo Agenda para Clean Architecture

## Mapeamento obrigatório (AGENTS.md)


| Item                   | Detalhe                                                                                                                                                                                                                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Módulos envolvidos** | `agenda` (refatorado), `acme` (consumidor), `application` (novo domínio agenda), `infrastructure` (novo adapter)                                                                                                                                                                     |
| **Fluxos impactados**  | `getPastaIILEX` (query módulo 1 + mapeamento responsável), `sendAgendaAutomatization` (config + 1 ou 2 envios), `sendAgenda` (pasta + adapter params + insert módulo Agenda)                                                                                                          |
| **Arquivos centrais**  | [agenda.service.ts](iilex-api/src/modules/agenda/agenda.service.ts), [acme.service.ts](iilex-api/src/modules/acme/acme.service.ts), [agenda.adapter.ts](iilex-api/src/utils/adapters/agenda.adapter.ts), [agenda.interface.ts](iilex-api/src/utils/interfaces/agenda.interface.ts) |
| **Testes**             | Novos: `application/agenda/use-cases/*.spec.ts`. Ajuste: `modules/agenda/tests/agenda.service.spec.ts` (facade). Opcional: adapter em infra. Acme: manter mocks do facade.                                                                                                           |


---

## 0. Contrato de mudança (obrigatório)

Conforme [iilex-api/AGENTS.md](iilex-api/AGENTS.md), **antes de qualquer alteração de feature** é obrigatório **preencher ou referenciar** o template de change request: [docs/templates/change-request.md](iilex-api/docs/templates/change-request.md).

---

## 1. Git worktree (obrigatório)

Conforme AGENTS.md do repositório, **toda alteração deve ser feita em um git worktree**, não na branch principal do clone principal.

**Passos antes de qualquer alteração de código:**

1. **Criar o worktree** a partir do diretório raiz do repositório (ex.: `c:\Users\eduar\Programacao\integracoes-iilex`):
  ```bash
   git worktree add ../integracoes-iilex-agenda-clean -b refactor/agenda-clean-architecture
  ```
2. **Trabalhar sempre no worktree**: abrir o projeto em `../integracoes-iilex-agenda-clean` (ou o caminho equivalente) e fazer commits nessa branch.
3. **Ao concluir**: push da branch e abertura do PR a partir desse worktree contra `main`.

Nome sugerido da branch: `refactor/agenda-clean-architecture` (ou `feat/agenda-clean-architecture`). O caminho do worktree pode ser ajustado (ex.: outro disco ou pasta).

---

## Referência de estrutura (application/cadastro)

- **Application**: portas em `ports/`, use-cases em `use-cases/`, DTOs em `dtos/`, erros em `errors/`.
- **Infrastructure**: adapter que implementa a porta (ex.: [IilexCadastroGateway](iilex-api/src/infrastructure/persistence/gateways/iilex-cadastro.gateway.ts)).
- **Module**: facade que injeta use-case(s), trata erros de negócio e converte para `BadRequestException` quando aplicável; importa `ApplicationModule` e `LoggingModule`.

Use-cases **não** importam infra nem framework; usam apenas portas (interfaces). Logger via porta (ex.: `LOGGER_PORT` já existente em [tokens](iilex-api/src/application/ports/tokens.ts)).

---

## Visão da arquitetura alvo

```mermaid
flowchart LR
  subgraph modules [Modules]
    AcmeService
    AgendaService[AgendaService facade]
  end
  subgraph application [Application]
    GetPastaIILEXUseCase
    SendAgendaAutomatizationUseCase
    Ports[AgendaIilexGateway, LoggerPort]
  end
  subgraph infrastructure [Infrastructure]
    AgendaIilexAdapter
  end
  AcmeService --> AgendaService
  AgendaService --> SendAgendaAutomatizationUseCase
  SendAgendaAutomatizationUseCase --> GetPastaIILEXUseCase
  SendAgendaAutomatizationUseCase --> Ports
  GetPastaIILEXUseCase --> Ports
  AgendaIilexAdapter --> Ports
  AgendaIilexAdapter --> QueryUseCase[QueryModulesAndSubmodulesUseCase]
  AgendaIilexAdapter --> InsertUseCase[InsertInModuleUseCase]
```



---

## 2. Domain (opcional e mínimo)

- **Constantes de configuração**: a lista `AGENDA_CONFIGS` (idtabaux2, idtabaux16, nome) pode ficar em `src/application/agenda/domain/agenda-config.ts` (ou dentro do use-case) como dado estático; não precisa de porta se for constante.
- **Entidades**: não é obrigatório criar entidades novas; usar DTOs de aplicação. `ProcessoApiData` continua em [processo.interface.ts](iilex-api/src/utils/interfaces/processo.interface.ts) (re-export de domain se já existir) ou referenciado pelos DTOs do agenda.

---

## 3. Application (`src/application/agenda/`)

### 2.1 Portas

- `**agenda-iilex.gateway.ts**` (ou `agenda-iilex.port.ts`):
  - `queryPastaIILEX(processo: ProcessoAgendaInput): Promise<PastaIILEXOutput>` — consulta módulo 1 e retorna `{ pasta_iilex, responsavel_externo }` (o mapeamento responsável por idtabaux2/responsavelExterno fica no use-case).
  - `insertAgenda(input: InsertAgendaInput): Promise<InsertInModuleResult>` — recebe dados já “de aplicação”; o adapter monta o payload (lógica atual do [AgendaAdapter](iilex-api/src/utils/adapters/agenda.adapter.ts)) e chama o gateway de inserção (ex.: `InsertInModuleUseCase` ou porta equivalente).
- **Logger**: reutilizar `**LOGGER_PORT**` ([application/ports/tokens.ts](iilex-api/src/application/ports/tokens.ts) e [logger.port.ts](iilex-api/src/application/iilex/core/ports/logger.port.ts)); não criar AGENDA_LOGGER_PORT para evitar proliferação de tokens.

### 2.2 DTOs

- `**get-pasta-iilex.input.ts**` / `**pasta-iilex.output.ts**`: tipo do processo (texto1, idtabaux2, idtabaux16, etc.) e `{ pasta_iilex, responsavel_externo }`.
- `**send-agenda-automatization.input.ts**`: `idprocesso`, `processo` (ProcessoApiData ou equivalente).
- `**insert-agenda.input.ts**`: usado pela porta; contém `pastaIilex`, `idprocesso`, `processo`, `isTrabalhista` para o adapter montar o payload (e eventualmente usar uma porta de ambiente para `getUsuarioCadastroPorAmbiente`, ex.: `**ENVIRONMENT_PORT**` já usado no cadastro).

Interfaces atuais em [agenda.interface.ts](iilex-api/src/utils/interfaces/agenda.interface.ts) (`AgendaData`, `AdaptedAgendaData`, `AgendaConfig`) podem ser movidas/reexportadas em `application/agenda/dtos` onde fizer sentido, mantendo compatibilidade com o que o Acme/processo passam.

### 2.3 Erros (application/agenda/errors)

- `**PastaIILEXNotFoundError**`: quando a query não retorna Pasta_iiLex (substitui `BadRequestException` no use-case).
- `**AgendaSendError**` (opcional): para falha ao inserir agenda; ou reutilizar erro genérico de inserção se já existir.
- Config não encontrada: hoje o fluxo só retorna sem lançar; manter esse comportamento no use-case (sem erro novo).

### 2.4 Use-cases

- `**GetPastaIILEXUseCase**`:
  - Entrada: processo (texto1, idtabaux2, idtabaux16, etc.).
  - Chama a porta `queryPastaIILEX` (ou equivalente que retorne registro bruto) e aplica a **regra de mapeamento** responsavelExterno → responsavelId (idtabaux2 12/13 → '84', danielle.batista → '26', etc.); retorna `PastaIILEXOutput`.
  - Em caso de “pasta não encontrada”, lança `PastaIILEXNotFoundError`.
  - Usa apenas porta(s) + logger (porta); sem `axios`, sem `IilexService` direto.
- `**SendAgendaAutomatizationUseCase**`:
  - Entrada: `idprocesso`, `processo`.
  - Resolve configuração a partir da lista estática (AGENDA_CONFIGS); se não houver config, retorna sem lançar (comportamento atual).
  - Se trabalhista: chama uma vez a porta `insertAgenda` (com isTrabalhista true).
  - Se não trabalhista: chama duas vezes `insertAgenda` (primeiro isTrabalhista false, depois true).
  - Para cada envio: obter pasta (via `GetPastaIILEXUseCase` ou via porta que encapsule isso) e chamar `insertAgenda` com os dados corretos. A porta `insertAgenda` recebe tudo que o adapter precisa para montar o payload (incl. `isTrabalhista`).
  - Usa **AgendaIilexGateway**, **GetPastaIILEXUseCase** (ou apenas a porta, conforme desenho) e **LoggerPort**; sem Nest, sem infra.

Injeção: por **tokens** em [application/ports/tokens.ts](iilex-api/src/application/ports/tokens.ts) (ex.: `AGENDA_IILEX_GATEWAY`). Registrar use-cases e porta no **ApplicationModule** com `useFactory` injetando a porta e o `LOGGER_PORT`.

---

## 4. Infrastructure

- `**AgendaIilexAdapter**` (ex.: em `src/infrastructure/agenda/agenda-iilex.adapter.ts` ou em `persistence/gateways`):
  - Implementa a porta **AgendaIilexGateway**.
  - **queryPastaIILEX**: chama `QueryModulesAndSubmodulesUseCase.execute({ module: 1, params: { texto1:` "${processo.texto1}" `} })`, extrai `Pasta_iiLex` e `Responsável_Externo` do primeiro registro e retorna; o mapeamento responsavelExterno → responsavelId fica no use-case, então o adapter pode retornar o registro bruto ou já o DTO combinado (definir contrato da porta de forma que o use-case não dependa do formato da API).
  - **insertAgenda**: monta o payload com a lógica atual do [AgendaAdapter](iilex-api/src/utils/adapters/agenda.adapter.ts) (datas, tipo compromisso, usuário responsável); para `getUsuarioCadastroPorAmbiente()` usar **ENVIRONMENT_PORT** (EnvironmentAdapter já existe no [PersistenceModule](iilex-api/src/infrastructure/persistence/persistence.module.ts)). Em seguida chama `InsertInModuleUseCase.execute({ module: 'Agenda', params })`.
  - O adapter deve receber no construtor: `QueryModulesAndSubmodulesUseCase`, `InsertInModuleUseCase`, e `ENVIRONMENT_PORT` (e opcionalmente logger se necessário). Esses já estão disponíveis no `ApplicationModule` / `PersistenceModule`.

Registro: o token `AGENDA_IILEX_GATEWAY` pode ser registrado no **ApplicationModule** (ou em um módulo de infra que seja importado pelo ApplicationModule), com `useClass: AgendaIilexAdapter` e `inject` dos use-cases e da `ENVIRONMENT_PORT`.

---

## 5. Modules (`src/modules/agenda/`)

- **AgendaService** vira **facade**:
  - Remove dependência direta de `IilexService` e `DatabaseLoggerService` (concreto).
  - Injeta `SendAgendaAutomatizationUseCase` (e, se exposto, `GetPastaIILEXUseCase`).
  - Métodos públicos mantidos: `getPastaIILEX(processo)` e `sendAgendaAutomatization(idprocesso, processo)`.
  - Delega para o(s) use-case(s); em caso de `PastaIILEXNotFoundError` (e outros erros de negócio definidos), converte para `BadRequestException` com a mensagem do erro; logs de falha podem usar o logger do Nest já existente no facade (ou uma porta, conforme padrão do projeto).
- **AgendaModule**: importa **ApplicationModule** (e **LoggingModule** se o facade usar logger); declara e exporta **AgendaService**. Não precisa exportar use-cases; o Acme continua usando apenas **AgendaService**.

Nenhuma alteração necessária na **assinatura** dos métodos do AgendaService do ponto de vista do Acme; apenas a implementação interna passa a delegar para os use-cases.

---

## 6. Token e wiring

- Em [application/ports/tokens.ts](iilex-api/src/application/ports/tokens.ts): adicionar `AGENDA_IILEX_GATEWAY`.
- Em [ApplicationModule](iilex-api/src/application/application.module.ts):
  - Registrar `GetPastaIILEXUseCase` e `SendAgendaAutomatizationUseCase` com `useFactory` e `inject: [AGENDA_IILEX_GATEWAY, LOGGER_PORT]` (e `GetPastaIILEXUseCase` para o `SendAgendaAutomatizationUseCase` onde fizer sentido).
  - Registrar `AGENDA_IILEX_GATEWAY` com `useClass: AgendaIilexAdapter` e `inject` dos use-cases de IILEX e `ENVIRONMENT_PORT` (o adapter de agenda fica em infrastructure; o ApplicationModule pode importar um módulo de infra que exporte esse provider, ou registrar o adapter diretamente se for o padrão).
- Garantir que **PersistenceModule** (ou o módulo que fornece `ENVIRONMENT_PORT`) esteja importado pelo **ApplicationModule**, para o adapter de agenda poder usar `ENVIRONMENT_PORT`.

---

## 7. Testes

- **application/agenda/use-cases/get-pasta-iilex.use-case.spec.ts**: mock da porta (query retornando pasta e responsável); testar mapeamento de responsavelId e lançamento de `PastaIILEXNotFoundError`.
- **application/agenda/use-cases/send-agenda-automatization.use-case.spec.ts**: mock da porta e de GetPastaIILEXUseCase; testar “config não encontrada” (retorna sem lançar), trabalhista (1 insert), não trabalhista (2 inserts).
- **modules/agenda/tests/agenda.service.spec.ts**: ajustar para o facade; mocks de `SendAgendaAutomatizationUseCase` (e `GetPastaIILEXUseCase` se o facade o expuser); testar que erros de negócio viram `BadRequestException`.
- **acme.service.spec.ts**: manter mocks do **AgendaService** (facade); não precisa mockar use-cases diretamente.

---

## 8. Diff budget e ordem de execução

- **Diff budget** (AGENTS.md): máx. 15 arquivos ou 400 linhas por PR. Se a conversão passar disso, dividir em 2 PRs, por exemplo:
  - **PR 1**: application/agenda (portas, DTOs, erros, use-cases, tokens, registro no ApplicationModule) + infrastructure (AgendaIilexAdapter) + testes dos use-cases.
  - **PR 2**: modules/agenda (facade + module) + ajuste de testes do facade e smoke.
- Ordem sugerida: **criar worktree e passar a trabalhar nele** → portas e DTOs → erros → use-cases e testes → adapter em infra e registro → facade e AgendaModule → verificação com Acme e testes E2E/smoke → push e abertura do PR a partir do worktree.

---

## 9. Checklist pós-implementação

- Use-cases sem import de `@nestjs/common`, `axios`, `fs`, `path` ou logger concreto.
- Controller não existe no agenda (apenas facade); Acme continua chamando `AgendaService.sendAgendaAutomatization` e `getPastaIILEX` sem mudança de contrato.
- Rodar `npm run verify` (lint + test + typecheck) e smoke em 1 endpoint ou fluxo que dispare agenda.
