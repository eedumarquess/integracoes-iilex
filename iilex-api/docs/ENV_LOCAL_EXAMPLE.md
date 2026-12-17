# Exemplo de .env.local

Este arquivo mostra o conteúdo que deve estar no arquivo `.env.local` para desenvolvimento local com Oracle Docker.

**IMPORTANTE:** Copie este conteúdo para um arquivo chamado `.env.local` na raiz do projeto `grupo-acme-iilex-automacao`.

```env
# Application Environment - Local Development (Standalone)
# Copy this file to .env.local and adjust values as needed

NODE_ENV=development
PORT=9700

# Logging Configuration
LOG_LEVEL=debug
LOG_TO_DB=true

# LGPD Compliance - Audit Logs Encryption
# Generate secure key: openssl rand -hex 32
# For local development, you can use a simple key, but never commit it
AUDIT_ENCRYPTION_KEY=your-local-dev-key-here-change-in-production

# Database Configuration (Oracle XE Local)
# These values point to the Oracle XE container running locally
DB_TYPE=oracle

DEV_DATABASE_HOST=localhost
DEV_DATABASE_SID=XE
DEV_DATABASE_USER=ACME_APP
DEV_DATABASE_PASSWORD=AcmeApp#123
DEV_DATABASE_SCHEMA=ACME_APP
DEV_DATABASE_PORT=1521

# Database Getter Configuration (if different from main database)
# For local development, can use same as DEV_DATABASE_* or leave empty
DEV_DATABASE_GETTER_HOST=localhost
DEV_DATABASE_GETTER_SID=XE
DEV_DATABASE_GETTER_USER=ACME_APP
DEV_DATABASE_GETTER_PASSWORD=AcmeApp#123
DEV_DATABASE_GETTER_SCHEMA=ACME_APP

# Logs Database Configuration
# For local development, you can use Oracle for logs too, or set up MySQL separately
LOGS_DB_TYPE=oracle
DEV_LOGS_DATABASE_HOST=localhost
DEV_LOGS_DATABASE_PORT=1521
DEV_LOGS_DATABASE_SID=XE
DEV_LOGS_DATABASE_SCHEMA=ACME_APP
DEV_LOGS_DATABASE_USER=ACME_APP
DEV_LOGS_DATABASE_PASSWORD=AcmeApp#123

# Alternative: Use MySQL for logs (requires MySQL container)
# LOGS_DB_TYPE=mysql
# DEV_LOGS_DATABASE_HOST=localhost
# DEV_LOGS_DATABASE_PORT=3306
# DEV_LOGS_DATABASE_DATABASE=acme_logs
# DEV_LOGS_DATABASE_USER=root
# DEV_LOGS_DATABASE_PASSWORD=root

# Manager Configuration
# Configure with your Manager API credentials
DEV_MANAGER_URL_TOKEN=
DEV_MANAGER_URL_ADD_DOCUMENTOS=

# Kurier Configuration
# Configure with your Kurier API credentials
DEV_KURIER_URL_TOKEN=
DEV_KURIER_URL_GET_DOCUMENTOS=

# Iilex Configuration
# Configure with your Iilex API credentials
DEV_IILEX_URL=
DEV_IILEX_USERNAME=
DEV_IILEX_PASSWORD=
```

## Como usar

1. Copie o conteúdo acima
2. Crie um arquivo `.env.local` na raiz do projeto `grupo-acme-iilex-automacao`
3. Cole o conteúdo e ajuste as variáveis conforme necessário (especialmente Iilex, Manager, Kurier se você tiver credenciais)
4. **NUNCA** commite o arquivo `.env.local` no Git (ele já está no `.gitignore`)
