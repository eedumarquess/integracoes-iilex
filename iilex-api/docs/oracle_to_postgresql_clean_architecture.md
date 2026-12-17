**Resumo**
Implementada a migracao Oracle -> PostgreSQL com Clean Architecture, unificando todas as tabelas em uma unica conexao TypeORM e separando camadas de domain, application e infrastructure. Procedures Oracle foram removidas e substituidas por gateways stub.

**Estrutura Clean Architecture**
Criadas as pastas `src/domain`, `src/application` e `src/infrastructure` com entidades de dominio, ports, use cases e implementacoes de persistencia.

**Conexao Unica PostgreSQL**
Atualizado `src/config/database.config.ts` e `src/config/configuration.ts` para usar apenas PostgreSQL e variaveis `DEV_DATABASE_*` e `PROD_DATABASE_*`. Removida a conexao de logs e o config de logs separado.

**Entidades e Mapeamentos**
TypeORM entities recriadas em `src/infrastructure/persistence/entities` com snake_case e schema `app_util` para `acme_processos_espera` e `pre_cap_fila`. Entidades de dominio adicionadas em `src/domain/entities`.

**Ports, Gateways e Use Cases**
Interfaces de ports adicionadas em `src/application/ports`. Use cases criados em `src/application/use-cases` com responsabilidades unicas. Gateways concretos em `src/infrastructure/persistence` e stubs para procedimentos Oracle (esteira e criterio de documento).

**Atualizacao de Modulos e Servicos**
Controllers e services agora usam use cases no lugar de `DatabaseService`. Modulos foram atualizados para importar `ApplicationModule`.

**Logging**
`DatabaseLoggerService`, `AuditLoggerService` e `LoggingModule` foram ajustados para usar a conexao default. Entidades de logs agora estao no mesmo banco.

**Docker e Migrations**
`docker-compose.local.yml` atualizado para Postgres. Adicionado `docker/postgres/init/001_init.sql` e migration `migrations/001_create_postgres_schema.sql` com criacao de tabelas em snake_case.

**Limpeza de Oracle**
Removidos SQLs de Oracle em `docker/oracle/init` e dependencia `oracledb` do `package.json`. Dependencia `pg` adicionada.

**Arquivos Principais Alterados**
app.module.ts, src/config/database.config.ts, src/config/configuration.ts, src/common/logging/*, src/modules/*, docker-compose.local.yml, env.example, .env.
