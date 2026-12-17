# Arquitetura Híbrida: Oracle (Dados) + MySQL (Logs)

## 📊 Visão Geral

O sistema utiliza uma **arquitetura híbrida** com duas conexões de banco de dados separadas:

1. **Oracle (conexão `default`)** - Banco principal para dados operacionais
2. **MySQL (conexão `logs`)** - Banco dedicado apenas para logs

## ✅ Vantagens desta Arquitetura

### 1. **Separação de Responsabilidades**
- Dados operacionais não são impactados por volume alto de logs
- Logs podem ter políticas de backup/retention diferentes

### 2. **Performance**
- Logs escritos de forma assíncrona não bloqueiam operações críticas
- Consultas de logs não competem por recursos com queries de dados

### 3. **Custo**
- MySQL é open source (sem custo de licenciamento)
- Oracle pode ser usado apenas onde realmente necessário

### 4. **Escalabilidade**
- Logs podem escalar independentemente
- Facilita análise e queries complexas em logs

### 5. **Manutenção**
- Backup de logs pode ser mais frequente/automático
- Políticas de retention diferentes para logs vs dados

## 🔧 Configuração

### Variáveis de Ambiente

```env
# Banco Principal (Oracle) - Dados Operacionais
DB_TYPE=oracle
PROD_DATABASE_HOST=seu_host_oracle
PROD_DATABASE_SID=ORCL
PROD_DATABASE_USER=usuario_oracle
PROD_DATABASE_PASSWORD=senha_oracle
PROD_DATABASE_SCHEMA=SCHEMA_ORACLE
PROD_DATABASE_PORT=1521

# Banco de Logs (MySQL) - Apenas Logs
LOGS_DB_TYPE=mysql
PROD_LOGS_DATABASE_HOST=host_do_banco_logs
PROD_LOGS_DATABASE_PORT=3306
PROD_LOGS_DATABASE_DATABASE=nome_do_banco_logs
PROD_LOGS_DATABASE_USER=usuario_logs
PROD_LOGS_DATABASE_PASSWORD=senha_banco_logs
```

## 📝 Como Funciona

### 1. Conexão Principal (Oracle)
- Usada por: `DatabaseService`, `AcmeService`, `IilexService`, etc.
- Dados: Documentos, processos, status, etc.
- Conexão: `default` (padrão do TypeORM)

### 2. Conexão de Logs (MySQL)
- Usada por: `DatabaseLoggerService`, `AuditLoggerService`
- Dados: Apenas logs (`ACME_LOGS`, `ACME_AUDIT_LOGS`)
- Conexão: `logs` (nomeada explicitamente)

### 3. Implementação

```typescript
// app.module.ts
TypeOrmModule.forRootAsync({
  // Conexão principal (Oracle)
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => ({
    type: 'oracle',
    // ... configuração Oracle
  }),
}),
TypeOrmModule.forRootAsync({
  name: 'logs', // Nome da conexão
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => getLogsDatabaseConfig(configService),
}),

// logging.module.ts
TypeOrmModule.forFeature([DocumentLogEntity, AuditLogEntity], 'logs'),

// databaseLogger.service.ts
@InjectRepository(DocumentLogEntity, 'logs')
private readonly logRepository: Repository<DocumentLogEntity>,
```

## 🚀 Setup Inicial

### 1. Instalar Driver MySQL

```bash
npm install mysql2
```

### 2. Criar Banco de Dados MySQL

```sql
CREATE DATABASE acme_logs CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Executar Migration

```bash
mysql -u usuario_logs -p acme_logs < migrations/create_acme_logs_table_mysql.sql
```

### 4. Configurar Variáveis de Ambiente

Adicione as credenciais no arquivo `.env` conforme mostrado acima.

## 🔍 Verificação

### Testar Conexão Oracle (Dados)
```typescript
// Deve conectar ao Oracle
const documents = await this.databaseService.getDocuments();
```

### Testar Conexão MySQL (Logs)
```typescript
// Deve conectar ao MySQL
this.logger.log('Teste de log', undefined, [{ operation: 'test' }]);
```

### Verificar Logs no MySQL
```sql
SELECT * FROM ACME_LOGS ORDER BY TIMESTAMP DESC LIMIT 10;
```

## ⚠️ Considerações Importantes

### 1. Transações Distribuídas
- **Não há transações distribuídas** entre Oracle e MySQL
- Logs são escritos de forma assíncrona (não bloqueiam)
- Se logging falhar, a operação principal continua

### 2. Consistência
- Logs podem ter pequeno delay (escrita assíncrona)
- Se MySQL estiver indisponível, logs são perdidos (mas operação continua)

### 3. Fallback
- Se MySQL não estiver disponível, logs não são salvos
- Aplicação continua funcionando normalmente
- Considere implementar fallback para arquivo se necessário

## 🔄 Alternativas

### Usar Oracle para Tudo
Se preferir centralizar, basta não configurar `LOGS_DB_TYPE` ou usar `oracle`:

```env
LOGS_DB_TYPE=oracle
PROD_LOGS_DATABASE_HOST=mesmo_host_oracle
PROD_LOGS_DATABASE_SID=ORCL
# ... mesma configuração do banco principal
```

### Usar PostgreSQL para Logs
```env
LOGS_DB_TYPE=postgres
PROD_LOGS_DATABASE_HOST=localhost
PROD_LOGS_DATABASE_PORT=5432
PROD_LOGS_DATABASE_DATABASE=acme_logs
PROD_LOGS_DATABASE_USER=postgres
PROD_LOGS_DATABASE_PASSWORD=senha
```

## 📊 Monitoramento

### Verificar Status das Conexões
```typescript
// No startup da aplicação, verificar se ambas conexões estão ativas
const oracleConnection = getConnection('default');
const logsConnection = getConnection('logs');

console.log('Oracle:', oracleConnection.isConnected);
console.log('MySQL Logs:', logsConnection.isConnected);
```

### Métricas Recomendadas
- Volume de logs por dia
- Tamanho do banco de logs
- Tempo de resposta de escrita de logs
- Taxa de falhas de escrita de logs

## 🎯 Conclusão

A arquitetura híbrida oferece:
- ✅ Melhor performance
- ✅ Menor custo
- ✅ Maior flexibilidade
- ✅ Separação de responsabilidades

**Recomendação**: Use MySQL para logs em produção para reduzir impacto no Oracle principal.

