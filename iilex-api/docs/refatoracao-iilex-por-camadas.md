# Refatoracao IILEX por camadas

## Resumo
- Criadas camadas de Domain/Application/Infrastructure para o modulo IILEX.
- IilexService passou a ser uma facade que delega para use cases e para o port HTTP.
- Erros e acesso externo (HTTP, FS, cache, logger) foram movidos para ports/adapters.

## Domain
- `iilex-api/src/domain/iilex/types.ts`: `QueryMovementsParams`.
- `iilex-api/src/domain/iilex/helpers.ts`: helpers puros (`buildQueryParams`, `extractIilexId`, `findSubModule`, `findCampoEncontrado`, `findValorEncontrado`).

## Application (ports + use cases)
- Ports:
  - `iilex-api/src/application/iilex/ports/iilex-api.port.ts`
  - `iilex-api/src/application/iilex/ports/file-storage.port.ts`
  - `iilex-api/src/application/iilex/ports/path-resolver.port.ts`
  - `iilex-api/src/application/iilex/ports/cache.port.ts`
  - `iilex-api/src/application/iilex/ports/logger.port.ts`
  - `iilex-api/src/application/iilex/ports/processo-erro.port.ts`
- Use cases:
  - `iilex-api/src/application/iilex/use-cases/insert-in-module.usecase.ts`
  - `iilex-api/src/application/iilex/use-cases/get-info-by-configuration.usecase.ts`
  - `iilex-api/src/application/iilex/use-cases/send-document.usecase.ts`
  - `iilex-api/src/application/iilex/use-cases/send-historico.usecase.ts`

## Infrastructure (adapters)
- HTTP: `iilex-api/src/infrastructure/iilex/http/axios-iilex-api.adapter.ts`
- FS: `iilex-api/src/infrastructure/iilex/fs/node-file-storage.adapter.ts`
- Path: `iilex-api/src/infrastructure/iilex/fs/default-path-resolver.adapter.ts`
- Cache: `iilex-api/src/infrastructure/iilex/cache/cache-manager.adapter.ts`
- Logger: `iilex-api/src/infrastructure/iilex/logging/database-logger.adapter.ts`
- Processo erro: `iilex-api/src/infrastructure/iilex/process/processo-erro.adapter.ts`

## Modulos e wiring
- `ApplicationModule` agora registra os ports/adapters e exporta os tokens para uso nos modulos que importam `ApplicationModule`.
- `IilexModule` ficou responsavel por expor o `IilexService` e importar o `ApplicationModule`.
- `IilexService` foi simplificado e delega para os use cases:
  - `insertInModule` -> `InsertInModuleUseCase`
  - `sendHistorico` -> `SendHistoricoUseCase`
  - `getInfoByConfiguration` -> `GetInfoByConfigurationUseCase`
  - `sendDocument` -> `SendDocumentUseCase`

## Testes adicionados
- `iilex-api/src/application/iilex/use-cases/insert-in-module.usecase.spec.ts`
- `iilex-api/src/application/iilex/use-cases/get-info-by-configuration.usecase.spec.ts`
- `iilex-api/src/application/iilex/use-cases/send-historico.usecase.spec.ts`

## Como rodar testes
```bash
cd iilex-api
npm test -- insert-in-module.usecase.spec.ts
npm test -- get-info-by-configuration.usecase.spec.ts
npm test -- send-historico.usecase.spec.ts
```
