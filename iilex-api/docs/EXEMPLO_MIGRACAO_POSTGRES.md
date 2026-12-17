# Exemplo Prático: Migração para PostgreSQL

Este guia mostra passo a passo como migrar o sistema de logging de Oracle para PostgreSQL.

## 📋 Pré-requisitos

- PostgreSQL instalado e rodando
- Acesso ao banco de dados Oracle atual (para backup)
- Node.js e npm instalados

## 🔧 Passo 1: Instalar Dependências

```bash
cd grupo-acme-iilex-automacao
npm install pg @types/pg
```

## ⚙️ Passo 2: Atualizar Configuração

### 2.1 Atualizar `src/app.module.ts`

Substitua a configuração do TypeORM:

```typescript
import { getDatabaseConfig } from './config/database.config';

// No @Module imports:
TypeOrmModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => getDatabaseConfig(configService),
}),
```

### 2.2 Atualizar `src/config/configuration.ts`

Adicione suporte para `database` além de `sid`:

```typescript
database: {
  type: getEnv('DATABASE_TYPE', false) || 'oracle', // Novo
  host: getEnv('DATABASE_HOST', true),
  port: getEnv('DATABASE_PORT', false) || (getEnv('DATABASE_TYPE') === 'postgres' ? '5432' : '1521'),
  sid: getEnv('DATABASE_SID', false), // Oracle
  database: getEnv('DATABASE_DATABASE', false), // PostgreSQL/MySQL
  user: getEnv('DATABASE_USER', true),
  password: getEnv('DATABASE_PASSWORD', true),
  schema: getEnv('DATABASE_SCHEMA', false), // Oracle
},
```

### 2.3 Atualizar `.env`

```env
# Tipo de banco de dados
DB_TYPE=postgres

# Configuração PostgreSQL
DEV_DATABASE_HOST=localhost
DEV_DATABASE_PORT=5432
DEV_DATABASE_DATABASE=acme_db
DEV_DATABASE_USER=postgres
DEV_DATABASE_PASSWORD=sua_senha
```

## 🗄️ Passo 3: Criar Banco de Dados PostgreSQL

```bash
# Conectar ao PostgreSQL
psql -U postgres

# Criar banco de dados
CREATE DATABASE acme_db;

# Criar usuário (opcional)
CREATE USER acme_user WITH PASSWORD 'sua_senha';
GRANT ALL PRIVILEGES ON DATABASE acme_db TO acme_user;

# Sair
\q
```

## 📊 Passo 4: Criar Tabelas

### 4.1 Criar tabela ACME_LOGS

```sql
-- Conectar ao banco
psql -U postgres -d acme_db

-- Criar tabela (ajustar conforme sua estrutura atual)
CREATE TABLE ACME_LOGS (
    ID SERIAL PRIMARY KEY,
    ID_DOCUMENTO_ORIGEM INTEGER NULL,
    NPU VARCHAR(50) NULL,
    CORRELATION_ID VARCHAR(100) NULL,
    TIMESTAMP TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    LEVEL_LOG VARCHAR(20) NOT NULL,
    MODULO VARCHAR(100) NOT NULL,
    OPERACAO VARCHAR(100) NOT NULL,
    MENSAGEM VARCHAR(500) NOT NULL,
    ID_EXTERNO VARCHAR(100) NULL,
    CODIGO_ERRO VARCHAR(100) NULL,
    DETALHES_ERRO TEXT NULL,
    STACK_TRACE TEXT NULL
);

-- Criar índices
CREATE INDEX IDX_ACME_LOGS_CORRELATION_ID ON ACME_LOGS(CORRELATION_ID);
CREATE INDEX IDX_ACME_LOGS_NPU ON ACME_LOGS(NPU);
CREATE INDEX IDX_ACME_LOGS_TIMESTAMP ON ACME_LOGS(TIMESTAMP);
```

### 4.2 Executar Migration do Correlation ID

```bash
psql -U postgres -d acme_db -f migrations/add_correlation_id_to_acme_logs_postgres.sql
```

## 🔄 Passo 5: Migrar Dados (Opcional)

Se você quiser migrar os dados existentes do Oracle para PostgreSQL:

```bash
# Exportar dados do Oracle
# (usar ferramenta como Oracle SQL Developer ou pgloader)

# Exemplo usando pgloader (instalar primeiro: apt-get install pgloader)
pgloader oracle://user:pass@oracle-host:1521/SID postgresql://user:pass@localhost:5432/acme_db
```

Ou manualmente:

```sql
-- No Oracle: Exportar para CSV
-- No PostgreSQL: Importar CSV
COPY ACME_LOGS FROM '/caminho/para/acme_logs.csv' WITH CSV HEADER;
```

## ✅ Passo 6: Testar

### 6.1 Testar Conexão

```bash
npm run start:dev
```

Verifique se não há erros de conexão no console.

### 6.2 Testar Logging

Faça uma requisição à API e verifique se os logs estão sendo salvos:

```sql
-- Verificar se logs estão sendo criados
SELECT * FROM ACME_LOGS ORDER BY TIMESTAMP DESC LIMIT 10;
```

### 6.3 Verificar Correlation IDs

```sql
-- Verificar se correlationId está sendo preenchido
SELECT CORRELATION_ID, COUNT(*) 
FROM ACME_LOGS 
WHERE CORRELATION_ID IS NOT NULL 
GROUP BY CORRELATION_ID 
LIMIT 10;
```

## 🐛 Troubleshooting

### Erro: "relation does not exist"

A tabela não foi criada. Execute o script SQL do Passo 4.

### Erro: "password authentication failed"

Verifique as credenciais no `.env`.

### Erro: "could not connect to server"

Verifique se o PostgreSQL está rodando:
```bash
sudo systemctl status postgresql
```

### Logs não aparecem

1. Verifique `LOG_TO_DB=true` no `.env`
2. Verifique o nível de log: `LOG_LEVEL=log` ou `debug`
3. Verifique os logs do console para erros

## 📝 Checklist Final

- [ ] PostgreSQL instalado e rodando
- [ ] Dependências instaladas (`pg`, `@types/pg`)
- [ ] Configuração atualizada (`app.module.ts`, `configuration.ts`)
- [ ] Variáveis de ambiente configuradas (`.env`)
- [ ] Banco de dados criado
- [ ] Tabelas criadas
- [ ] Migration executada
- [ ] Aplicação inicia sem erros
- [ ] Logs sendo salvos corretamente
- [ ] Correlation IDs funcionando

## 🚀 Próximos Passos

Após confirmar que tudo está funcionando:

1. **Backup do Oracle** (se ainda não fez)
2. **Atualizar documentação** do projeto
3. **Atualizar scripts de deploy**
4. **Configurar monitoramento** do novo banco
5. **Planejar desativação** do Oracle (se aplicável)

