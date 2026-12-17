# Oracle XE local (Docker)

Este documento explica como rodar Oracle XE localmente usando Docker para desenvolvimento standalone, sem necessidade de VPN.

## Pré-requisitos

- Docker Desktop instalado e rodando
- Porta 1521 (Oracle) livre no host
- Node.js e npm instalados (para rodar a aplicação)

## Arquivos

- `docker-compose.local.yml` - Configuração do container Oracle
- `docker/oracle/init/01-create-user.sql` - Script de criação de usuário
- `docker/oracle/init/02-create-tables.sql` - Script de criação de tabelas
- `.env.local.example` - Template de variáveis de ambiente

## Início Rápido

### 1. Criar arquivo de ambiente local

Copie o conteúdo do arquivo de exemplo e crie o arquivo `.env.local`:

```bash
# Windows PowerShell
# Copie o conteúdo de docs/ENV_LOCAL_EXAMPLE.md para .env.local
# Ou crie manualmente o arquivo .env.local na raiz do projeto

# Linux/Mac
# Copie o conteúdo de docs/ENV_LOCAL_EXAMPLE.md para .env.local
```

**Alternativa:** Veja o conteúdo completo em `docs/ENV_LOCAL_EXAMPLE.md` e copie para criar o arquivo `.env.local` na raiz do projeto.

Edite `.env.local` e configure:
- Credenciais do Oracle (já estão pré-configuradas para o container local)
- URLs e credenciais do Iilex, Manager, Kurier (se necessário para testes)

### 2. Iniciar Oracle XE

```bash
docker-compose -f docker-compose.local.yml up -d oracle
```

### 3. Acompanhar logs até estar pronto

```bash
docker-compose -f docker-compose.local.yml logs -f oracle
```

**Importante:** Oracle XE pode levar 2-5 minutos na primeira inicialização. Aguarde até ver mensagens indicando que o banco está pronto.

### 4. Verificar se está funcionando

```bash
# Verificar status do container
docker-compose -f docker-compose.local.yml ps

# Testar conexão via SQL*Plus
docker exec -it oracle-xe sqlplus ACME_APP/AcmeApp#123@XE
```

### 5. Rodar a aplicação

Com o Oracle rodando, inicie a aplicação:

```bash
# Certifique-se de que NODE_ENV=development no .env.local
npm run start:dev
```

## Informações de Conexão

- **Host:** `localhost`
- **Porta:** `1521`
- **SID/Service Name:** `XE` (ou `XEPDB1` para conectar diretamente ao PDB)
- **Usuário:** `ACME_APP`
- **Senha:** `AcmeApp#123`
- **Schema:** `ACME_APP`

**Nota:** Oracle XE usa PDB (Pluggable Database). O service name `XE` aponta automaticamente para o PDB `XEPDB1` onde o usuário foi criado.

## Acesso via SQL*Plus (dentro do container)

```bash
docker exec -it oracle-xe sqlplus ACME_APP/AcmeApp#123@XE
```

Ou como SYSTEM (senha: `AcmeLocal#123`):

```bash
docker exec -it oracle-xe sqlplus system/AcmeLocal#123@XE
```

## Comandos Úteis

### Parar Oracle

```bash
docker-compose -f docker-compose.local.yml stop oracle
```

### Iniciar Oracle novamente

```bash
docker-compose -f docker-compose.local.yml start oracle
```

### Ver logs em tempo real

```bash
docker-compose -f docker-compose.local.yml logs -f oracle
```

### Resetar banco (apagar todos os dados)

```bash
# ⚠️ ATENÇÃO: Isso apaga todos os dados!
docker-compose -f docker-compose.local.yml down -v
```

Depois, inicie novamente:

```bash
docker-compose -f docker-compose.local.yml up -d oracle
```

**Importante:** Se você já rodou o container antes e teve erros nos scripts de inicialização, é recomendado resetar o banco para garantir que tudo seja criado corretamente.

## Estrutura de Tabelas Criadas

O script de inicialização cria automaticamente:

1. **Tabelas principais:**
   - `ACME_FINALIZADOS_JSON` - Documentos capturados
   - `ACME_DOCUMENTOS_STATUS` - Status dos documentos

2. **Tabelas de logs:**
   - `ACME_LOGS` - Logs operacionais (retenção: 90 dias)
   - `ACME_AUDIT_LOGS` - Logs de auditoria (retenção: 5 anos)

## Troubleshooting

### Porta 1521 já está em uso

Se a porta 1521 estiver ocupada, você pode:

1. **Parar o serviço que está usando a porta:**
   ```bash
   # Windows: Verificar qual processo está usando
   netstat -ano | findstr :1521
   ```

2. **Ou alterar a porta no docker-compose.local.yml:**
   ```yaml
   ports:
     - "1522:1521"  # Mapeia porta 1522 do host para 1521 do container
   ```
   E ajustar no `.env.local`:
   ```
   DEV_DATABASE_PORT=1522
   ```

### Aplicação não consegue conectar

1. Verifique se o container está rodando:
   ```bash
   docker-compose -f docker-compose.local.yml ps
   ```

2. Confirme que `NODE_ENV=development` no `.env.local`

3. Verifique se as variáveis `DEV_DATABASE_*` estão corretas:
   ```
   DEV_DATABASE_HOST=localhost
   DEV_DATABASE_SID=XE
   DEV_DATABASE_USER=ACME_APP
   DEV_DATABASE_PASSWORD=AcmeApp#123
   DEV_DATABASE_SCHEMA=ACME_APP
   DEV_DATABASE_PORT=1521
   ```

4. Teste a conexão manualmente:
   ```bash
   docker exec -it oracle-xe sqlplus ACME_APP/AcmeApp#123@XE
   ```

### Tabelas de logs não existem

Se as tabelas de logs não foram criadas:

1. Verifique os logs do container para erros:
   ```bash
   docker-compose -f docker-compose.local.yml logs oracle
   ```

2. Conecte no banco e verifique:
   ```sql
   SELECT table_name FROM user_tables WHERE table_name LIKE 'ACME%';
   ```

3. Se necessário, recrie o banco:
   ```bash
   docker-compose -f docker-compose.local.yml down -v
   docker-compose -f docker-compose.local.yml up -d oracle
   ```

### Oracle demora muito para iniciar

Isso é normal na primeira inicialização. Oracle XE pode levar 2-5 minutos. Aguarde até ver mensagens de sucesso nos logs.

### Erro de permissão ao criar tabelas

Se houver erros de permissão, verifique se o usuário ACME_APP tem as permissões corretas. O script `01-create-user.sql` já concede as permissões necessárias.

## Backup e Restore

### Backup

```bash
# Fazer backup do volume Docker
docker run --rm -v integracoes-acme_oracle-xe-data:/data -v $(pwd):/backup alpine tar czf /backup/oracle-backup.tar.gz /data
```

### Restore

```bash
# Restaurar backup
docker run --rm -v integracoes-acme_oracle-xe-data:/data -v $(pwd):/backup alpine tar xzf /backup/oracle-backup.tar.gz -C /
```

## Notas Importantes

- **Dados persistem:** Os dados ficam salvos no volume Docker `oracle-xe-data` e não são perdidos ao parar o container
- **Primeira inicialização:** Pode levar alguns minutos
- **Limitações do Oracle XE:** 2GB RAM, 12GB storage, 2 CPUs (suficiente para desenvolvimento)
- **Senhas:** As senhas padrão são para desenvolvimento local. Em produção, use senhas fortes
- **Logs:** Por padrão, os logs também vão para o Oracle. Se preferir MySQL para logs, configure no `.env.local`
