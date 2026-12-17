# Alteracoes, Como Testar e Como Iniciar

## Alteracoes Realizadas
- Migracao para PostgreSQL com conexao unica (sem banco separado para logs).
- Estrutura Clean Architecture criada em `src/domain`, `src/application` e `src/infrastructure`.
- Use cases e ports adicionados em `src/application`.
- Gateways e repositories TypeORM em `src/infrastructure/persistence`.
- Procedures Oracle removidas e substituidas por stubs nos gateways.
- Entidades TypeORM ajustadas para snake_case e schema `app_util`.
- Logging agora usa conexao default (PostgreSQL).
- `docker-compose.local.yml` atualizado para Postgres.
- Scripts de Oracle removidos e init SQL de Postgres criado.
- `oracledb` removido e `pg` adicionado.
- Controllers/services atualizados para usar use cases.

## Como Iniciar
1. Suba o Postgres local:
   - `docker compose -f docker-compose.local.yml up -d`
2. Ajuste as variaveis em `.env`:
   - `DEV_DATABASE_HOST`
   - `DEV_DATABASE_PORT`
   - `DEV_DATABASE_DATABASE`
   - `DEV_DATABASE_USER`
   - `DEV_DATABASE_PASSWORD`
3. Instale dependencias:
   - `npm install`
4. Inicie a aplicacao:
   - `npm run start:dev`

## Como Testar
1. Rodar testes unitarios:
   - `npm test`
2. Testar endpoints basicos:
   - `GET /database/health`
   - `GET /database/test`
   - `GET /database/test-limited`

## Observacoes
- As tabelas sao criadas pelo init SQL em `docker/postgres/init/001_init.sql`.
- Se preferir migrations, use `migrations/001_create_postgres_schema.sql`.
- Procedures Oracle nao foram migradas por design; gateways correspondentes sao stubs.
