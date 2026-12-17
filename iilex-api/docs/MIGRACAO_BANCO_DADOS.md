# Guia de Migração de Banco de Dados

Este guia explica como adaptar o sistema de logging para usar diferentes bancos de dados além do Oracle.

## 📋 Índice

1. [Bancos Suportados](#bancos-suportados)
2. [Mudanças Necessárias](#mudanças-necessárias)
3. [Configuração do TypeORM](#configuração-do-typeorm)
4. [Adaptação das Entidades](#adaptação-das-entidades)
5. [Migrations SQL](#migrations-sql)
6. [Exemplos por Banco](#exemplos-por-banco)

## 🗄️ Bancos Suportados

O TypeORM suporta os seguintes bancos de dados:
- **PostgreSQL** (recomendado para novos projetos)
- **MySQL / MariaDB**
- **SQL Server**
- **SQLite** (apenas para desenvolvimento)
- **Oracle** (atual)

## 🔧 Mudanças Necessárias

### 1. Dependências do Package.json

Para cada banco, você precisa instalar o driver correspondente:

```bash
# PostgreSQL
npm install pg @types/pg

# MySQL
npm install mysql2

# SQL Server
npm install mssql

# SQLite (apenas dev)
npm install sqlite3
```

### 2. Configuração do TypeORM

A configuração principal está em `src/app.module.ts`. Você precisa mudar:

- `type`: 'oracle' → 'postgres' | 'mysql' | 'mssql' | 'sqlite'
- `port`: 1521 (Oracle) → 5432 (PostgreSQL) | 3306 (MySQL) | 1433 (SQL Server)
- `sid` (Oracle) → `database` (outros bancos)
- Remover `schema` (específico do Oracle)

### 3. Tipos de Dados nas Entidades

| Oracle | PostgreSQL | MySQL | SQL Server |
|--------|------------|-------|------------|
| `varchar2` | `varchar` | `varchar` | `nvarchar` |
| `clob` | `text` | `text` | `nvarchar(max)` |
| `number` | `numeric` ou `integer` | `int` ou `decimal` | `int` ou `decimal` |

## ⚙️ Configuração do TypeORM

### Exemplo: PostgreSQL

```typescript
TypeOrmModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => ({
    type: 'postgres',
    host: configService.get('database.host'),
    port: configService.get('database.port') || 5432,
    database: configService.get('database.database'), // ao invés de sid
    username: configService.get('database.user'),
    password: configService.get('database.password'),
    synchronize: false,
    entities: [__dirname + '/**/*.entity{.ts,.js}'],
    extra: {
      connectTimeout: 10000,
      requestTimeout: 30000,
    },
  }),
}),
```

### Exemplo: MySQL

```typescript
TypeOrmModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => ({
    type: 'mysql',
    host: configService.get('database.host'),
    port: configService.get('database.port') || 3306,
    database: configService.get('database.database'),
    username: configService.get('database.user'),
    password: configService.get('database.password'),
    synchronize: false,
    entities: [__dirname + '/**/*.entity{.ts,.js}'],
  }),
}),
```

## 📦 Adaptação das Entidades

### DocumentLogEntity - Versão Multi-Banco

Crie uma versão adaptável usando decoradores condicionais ou uma factory:

```typescript
// Exemplo usando função helper
function getColumnType(type: string, length?: number) {
  const dbType = process.env.DB_TYPE || 'oracle';
  
  switch (type) {
    case 'varchar':
      if (dbType === 'oracle') return 'varchar2';
      return 'varchar';
    case 'text':
      if (dbType === 'oracle') return 'clob';
      return 'text';
    case 'number':
      if (dbType === 'oracle') return 'number';
      return 'integer';
    default:
      return type;
  }
}
```

### Solução Recomendada: Entidades Separadas

Para máxima compatibilidade, crie versões específicas ou use uma factory:

```typescript
// src/database/entities/documentLog.entity.ts
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

const DB_TYPE = process.env.DB_TYPE || 'oracle';

// Helper para tipos de coluna
const getVarcharType = () => DB_TYPE === 'oracle' ? 'varchar2' : 'varchar';
const getTextType = () => DB_TYPE === 'oracle' ? 'clob' : 'text';
const getNumberType = () => DB_TYPE === 'oracle' ? 'number' : 'integer';

@Entity('ACME_LOGS')
export class DocumentLogEntity {
  @PrimaryGeneratedColumn({ name: 'ID' })
  id: number;

  @Column({ 
    type: getNumberType(), 
    nullable: true, 
    name: 'ID_DOCUMENTO_ORIGEM' 
  })
  idDocumentoOrigem: number | null;

  @Column({ 
    type: getVarcharType(), 
    length: 50, 
    nullable: true, 
    name: 'NPU' 
  })
  npu: string | null;

  @Column({ 
    type: getVarcharType(), 
    length: 100, 
    nullable: true, 
    name: 'CORRELATION_ID' 
  })
  correlationId: string | null;

  @CreateDateColumn({ name: 'TIMESTAMP' })
  timestamp: Date;

  @Column({ 
    type: getVarcharType(), 
    length: 20, 
    name: 'LEVEL_LOG' 
  })
  level_log: string;

  @Column({ 
    type: getVarcharType(), 
    length: 100, 
    name: 'MODULO' 
  })
  modulo: string;

  @Column({ 
    type: getVarcharType(), 
    length: 100, 
    name: 'OPERACAO' 
  })
  operacao: string;

  @Column({ 
    type: getVarcharType(), 
    length: 500, 
    name: 'MENSAGEM' 
  })
  mensagem: string;

  @Column({ 
    type: getVarcharType(), 
    length: 100, 
    nullable: true, 
    name: 'ID_EXTERNO' 
  })
  idExterno: string | null;

  @Column({
    type: getVarcharType(),
    length: 100,
    nullable: true,
    name: 'CODIGO_ERRO',
  })
  codigoErro: string | null;

  @Column({ 
    type: getTextType(), 
    nullable: true, 
    name: 'DETALHES_ERRO' 
  })
  detalhesErro: string | null;

  @Column({ 
    type: getTextType(), 
    nullable: true, 
    name: 'STACK_TRACE' 
  })
  stackTrace: string | null;
}
```

## 📝 Migrations SQL

### PostgreSQL

```sql
-- migrations/add_correlation_id_to_acme_logs_postgres.sql
ALTER TABLE ACME_LOGS
ADD COLUMN CORRELATION_ID VARCHAR(100) NULL;

CREATE INDEX IDX_ACME_LOGS_CORRELATION_ID ON ACME_LOGS(CORRELATION_ID);

COMMENT ON COLUMN ACME_LOGS.CORRELATION_ID IS 'ID de correlação para rastrear requisições através de múltiplos serviços';
```

### MySQL

```sql
-- migrations/add_correlation_id_to_acme_logs_mysql.sql
ALTER TABLE ACME_LOGS
ADD COLUMN CORRELATION_ID VARCHAR(100) NULL;

CREATE INDEX IDX_ACME_LOGS_CORRELATION_ID ON ACME_LOGS(CORRELATION_ID);

ALTER TABLE ACME_LOGS 
MODIFY COLUMN CORRELATION_ID VARCHAR(100) NULL 
COMMENT 'ID de correlação para rastrear requisições através de múltiplos serviços';
```

### SQL Server

```sql
-- migrations/add_correlation_id_to_acme_logs_sqlserver.sql
ALTER TABLE ACME_LOGS
ADD CORRELATION_ID NVARCHAR(100) NULL;

CREATE INDEX IDX_ACME_LOGS_CORRELATION_ID ON ACME_LOGS(CORRELATION_ID);

EXEC sp_addextendedproperty 
    @name = N'MS_Description', 
    @value = N'ID de correlação para rastrear requisições através de múltiplos serviços',
    @level0type = N'SCHEMA', @level0name = N'dbo',
    @level1type = N'TABLE', @level1name = N'ACME_LOGS',
    @level2type = N'COLUMN', @level2name = N'CORRELATION_ID';
```

## 🎯 Exemplos por Banco

### PostgreSQL - Configuração Completa

**1. Instalar dependências:**
```bash
npm install pg @types/pg
```

**2. Atualizar `src/app.module.ts`:**
```typescript
TypeOrmModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => ({
    type: 'postgres',
    host: configService.get('database.host'),
    port: configService.get('database.port') || 5432,
    database: configService.get('database.database'),
    username: configService.get('database.user'),
    password: configService.get('database.password'),
    synchronize: false,
    entities: [__dirname + '/**/*.entity{.ts,.js}'],
  }),
}),
```

**3. Atualizar `.env`:**
```env
DB_TYPE=postgres
DEV_DATABASE_HOST=localhost
DEV_DATABASE_PORT=5432
DEV_DATABASE_DATABASE=acme_db
DEV_DATABASE_USER=postgres
DEV_DATABASE_PASSWORD=senha
```

**4. Executar migration:**
```bash
psql -U postgres -d acme_db -f migrations/add_correlation_id_to_acme_logs_postgres.sql
```

### MySQL - Configuração Completa

**1. Instalar dependências:**
```bash
npm install mysql2
```

**2. Atualizar `src/app.module.ts`:**
```typescript
TypeOrmModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => ({
    type: 'mysql',
    host: configService.get('database.host'),
    port: configService.get('database.port') || 3306,
    database: configService.get('database.database'),
    username: configService.get('database.user'),
    password: configService.get('database.password'),
    synchronize: false,
    entities: [__dirname + '/**/*.entity{.ts,.js}'],
  }),
}),
```

**3. Atualizar `.env`:**
```env
DB_TYPE=mysql
DEV_DATABASE_HOST=localhost
DEV_DATABASE_PORT=3306
DEV_DATABASE_DATABASE=acme_db
DEV_DATABASE_USER=root
DEV_DATABASE_PASSWORD=senha
```

## ⚠️ Considerações Importantes

### 1. Nomes de Tabelas e Colunas

- Oracle usa **MAIÚSCULAS** por padrão
- Outros bancos são **case-sensitive** ou usam minúsculas
- Recomendação: usar nomes consistentes ou configurar `namingStrategy` no TypeORM

### 2. Limites de Tamanho

- Oracle `VARCHAR2(4000)` vs PostgreSQL `VARCHAR` sem limite prático
- `CLOB` no Oracle vs `TEXT` em outros (sem limite)

### 3. Sequências e Auto-increment

- Oracle usa `SEQUENCE`
- PostgreSQL usa `SERIAL` ou `GENERATED ALWAYS AS IDENTITY`
- MySQL usa `AUTO_INCREMENT`

O TypeORM gerencia isso automaticamente com `@PrimaryGeneratedColumn()`.

### 4. Transações e Locks

- Comportamento pode variar entre bancos
- Testar em ambiente de homologação antes de produção

## 🔄 Processo de Migração

1. **Backup do banco atual**
2. **Instalar driver do novo banco**
3. **Atualizar configuração do TypeORM**
4. **Adaptar entidades (se necessário)**
5. **Criar/executar migrations**
6. **Migrar dados (se necessário)**
7. **Testar em ambiente de homologação**
8. **Deploy em produção**

## 📚 Recursos Adicionais

- [TypeORM Documentation](https://typeorm.io/)
- [TypeORM Supported Databases](https://typeorm.io/data-source-options)
- [PostgreSQL Migration Guide](https://www.postgresql.org/docs/current/migration.html)
- [MySQL Migration Guide](https://dev.mysql.com/doc/refman/8.0/en/migration.html)

