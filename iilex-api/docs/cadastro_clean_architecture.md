# Cadastro Clean Architecture (2026-02-10)

**Resumo**
Migracao do modulo de cadastro para arquitetura limpa, separando regras em domain, application (use-cases + portas) e infrastructure (gateway IILEX), mantendo `modules/cadastro` como facade.

**Mudancas principais**
- Domain
  - `TipoPessoa` movido para `src/domain/enums/tipo-pessoa.enum.ts` com re-export em `src/utils/enums/tipo-pessoa.enum.ts`.
  - `ProcessoJudicial` movido para `src/domain/entities/processo-judicial.ts` com re-export em `src/utils/interfaces/processo.interface.ts`.
  - Tipos auxiliares do cadastro em `src/domain/entities/cadastro.ts`.
- Application
  - Porta `ICadastroIilexGateway` em `src/application/cadastro/ports/cadastro-iilex.gateway.ts`.
  - Porta `CadastroLoggerPort` (logger leve) para use-cases em `src/application/cadastro/ports/cadastro-logger.ts`.
  - Use-cases `CadastrarPessoaUseCase` e `CadastrarAdvogadoUseCase` em `src/application/cadastro/use-cases/`.
  - `ApplicationModule` exportando os novos use-cases.
- Infrastructure
  - Gateway `IilexCadastroGateway` em `src/infrastructure/persistence/gateways/iilex-cadastro.gateway.ts`.
  - `PersistenceModule` registra o token `CADASTRO_IILEX_GATEWAY` e importa `IilexModule`.
  - `IilexModule` usa `forwardRef` para evitar ciclo com `ApplicationModule`.
- Modules
  - `CadastroService` virou facade, delegando para os use-cases e mantendo logging.
  - `CadastroModule` importa `ApplicationModule` e `LoggingModule` e exporta `CadastroService`.

**Testes adicionados/ajustados**
- `src/application/cadastro/use-cases/cadastrar-pessoa.use-case.spec.ts`
- `src/application/cadastro/use-cases/cadastrar-advogado.use-case.spec.ts`
- `src/modules/cadastro/tests/cadastro.service.spec.ts` (ajustado para facade)

**Como rodar**
- `npm test`
- Filtros (opcional): `npm test -- cadastrar-pessoa.use-case` ou `npm test -- cadastrar-advogado.use-case`
