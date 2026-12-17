# Acme Orchestrator - Microserviço de Citações Judiciais

## Descrição
Microserviço NestJS para automação de cadastro de citações judiciais e criação de processos vinculados, utilizando BullMQ (Redis) para filas assíncronas e Oracle para persistência.

## Principais Tecnologias
- Node.js / NestJS
- BullMQ e @nestjs/bullmq
- Redis
- OracleDB (oracledb)
- @nestjs/schedule (para polling automático)
- Axios (para integrações HTTP)

## Estrutura de Pastas
```
src/
├── bullmq/
│   ├── citacao/
│   │   ├── citacao.producer.ts
│   │   └── citacao.processor.ts
│   ├── processo-vinculado/
│   │   ├── processo-vinculado.producer.ts
│   │   └── processo-vinculado.processor.ts
│   ├── bullmq.config.ts
│   └── bullmq.module.ts
├── controllers/
│   ├── citacao.controller.ts
│   ├── processo-vinculado.controller.ts
│   └── controllers.module.ts
├── services/
│   ├── citacao.service.ts
│   ├── processo-vinculado.service.ts
│   ├── processo-checker.service.ts
│   ├── polling.service.ts
│   ├── api-integration.service.ts
│   ├── iilex.service.ts
│   └── services.module.ts
├── repositories/
│   ├── citacoes-pendentes.repository.ts
│   └── vinculos-pendentes.repository.ts
├── database/
│   ├── database.module.ts
│   └── oracle.provider.ts
├── common/
│   ├── dtos/
│   │   ├── citacao.dto.ts
│   │   └── processo-vinculado.dto.ts
│   └── interfaces/
│       ├── citacao.interface.ts
│       └── processo.interface.ts
├── config/
│   └── environment.config.ts
├── app.module.ts
└── main.ts
```

## Fluxos

### 1. Citação
- **Rota:** `POST /citacao`
- **Fluxo:** Recebe dados → Verifica se processo existe → Cadastra na API original ou salva pendência
- **Polling:** A cada 5 minutos verifica pendências e reprocessa se processo existir

### 2. Processo Vinculado
- **Rota:** `POST /processo-vinculado`
- **Fluxo:** Recebe dados → Verifica se processo original existe → Cria vínculo na API original ou salva pendência
- **Polling:** A cada 5 minutos verifica pendências e reprocessa se processo existir

## Serviços Principais
- **ApiIntegrationService**: Faz chamadas HTTP para API original de cadastro
- **ProcessoCheckerService**: Consulta existência do processo na view Oracle
- **PollingService**: Reprocessa jobs pendentes automaticamente (a cada 5 min)
- **CitacaoService & ProcessoVinculadoService**: Lógica de negócio principal
- **IilexService**: Integração com API IILEX para verificação de processos

## Como Configurar e Rodar

### 1. Instalar Dependências
```bash
npm install
```

### 2. Configurar Variáveis de Ambiente
Copie `env.example` para `.env` e configure:

```bash
# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379

# Oracle Configuration
ORACLE_USER=your_oracle_user
ORACLE_PASSWORD=your_oracle_password
ORACLE_CONNECT_STRING=localhost:1521/your_service_name

# Application Configuration
PORT=3000

# API Integration
API_CADASTRO_URL=http://localhost:8080

# IILEX API Configuration
IILEX_URL=http://localhost:8081
IILEX_USERNAME=admin
IILEX_PASSWORD=admin

# Environment-specific configurations
NODE_ENV=development

# Development Environment (optional)
DEV_ORACLE_USER=dev_user
DEV_ORACLE_PASSWORD=dev_password
DEV_ORACLE_CONNECT_STRING=localhost:1521/dev_service
DEV_IILEX_URL=http://localhost:8081
DEV_IILEX_USERNAME=dev_user
DEV_IILEX_PASSWORD=dev_password

# Production Environment (optional)
PROD_ORACLE_USER=prod_user
PROD_ORACLE_PASSWORD=prod_password
PROD_ORACLE_CONNECT_STRING=localhost:1521/prod_service
PROD_IILEX_URL=https://seu-tenant.iilex.com.br/sistema
PROD_IILEX_USERNAME=api.usuario
PROD_IILEX_PASSWORD=prod_password
```

### 3. Configurar Banco de Dados
Crie as tabelas de pendências no Oracle:
```sql
-- Tabela para citações pendentes
CREATE TABLE acme_citacoes_pendentes (
    id VARCHAR2(50) PRIMARY KEY,
    processo_id VARCHAR2(50) NOT NULL,
    data_recebimento DATE NOT NULL,
    forma_recebimento VARCHAR2(100) NOT NULL,
    tentativas NUMBER DEFAULT 0,
    data_criacao DATE DEFAULT SYSDATE,
    data_ultima_tentativa DATE DEFAULT SYSDATE
);

-- Tabela para vínculos pendentes
CREATE TABLE acme_vinculos_pendentes (
    id VARCHAR2(50) PRIMARY KEY,
    processo_original_id VARCHAR2(50) NOT NULL,
    novo_processo_id VARCHAR2(50) NOT NULL,
    tentativas NUMBER DEFAULT 0,
    data_criacao DATE DEFAULT SYSDATE,
    data_ultima_tentativa DATE DEFAULT SYSDATE
);
```

### 4. Subir Infraestrutura
- **Redis:** `docker run -d -p 6379:6379 redis:alpine`
- **Oracle:** Configure sua instância Oracle

### 5. Rodar o Projeto
```bash
# Desenvolvimento
npm run start:dev

# Produção
npm run build
npm run start:prod

# Apenas build
npm run build
```

## Testando as APIs

### Usando Postman (Recomendado)
Para facilitar os testes, criamos uma coleção completa do Postman. Veja a pasta `docs/` para:
- Coleção Postman com todos os endpoints
- Ambiente configurado para desenvolvimento/produção
- Guia completo de configuração

### Usando cURL

#### Citação
```bash
curl -X POST http://localhost:3000/citacao \
  -H "Content-Type: application/json" \
  -d '{
    "processoId": "123456",
    "dataRecebimento": "2024-01-15T10:30:00Z",
    "formaRecebimento": "CARTORIO"
  }'
```

#### Processo Vinculado
```bash
curl -X POST http://localhost:3000/processo-vinculado \
  -H "Content-Type: application/json" \
  -d '{
    "processoOriginalId": "123456",
    "novoProcessoId": "789012"
  }'
```

## Funcionalidades

### ✅ Implementado
- [x] Estrutura completa do projeto NestJS
- [x] Filas BullMQ para processamento assíncrono
- [x] Controllers HTTP para receber dados
- [x] Services com lógica de negócio
- [x] Integração com API original via HTTP
- [x] Sistema de pendências (salvar/buscar/remover)
- [x] Polling automático a cada 5 minutos
- [x] Verificação de existência de processos
- [x] Tratamento de erros e logs
- [x] Implementar queries Oracle nos repositórios
- [x] ProcessoCheckerService com API IILEX (verificação de processos)
- [x] Configuração de ambiente (development/production)
- [x] Integração com API IILEX para verificação de processos

### 🔄 Próximos Passos
- [ ] Configurar autenticação na API original
- [ ] Adicionar validações de entrada
- [ ] Implementar testes unitários
- [ ] Configurar monitoramento e métricas

## Logging

Este projeto utiliza o Logger do NestJS para logging estruturado e observabilidade.

### Níveis de Log

O sistema suporta os seguintes níveis de log:

- **debug**: Informações detalhadas de desenvolvimento (valores de variáveis, fluxo de execução)
- **log**: Eventos normais de operação (documento processado, API chamada)
- **warn**: Situações anormais mas recuperáveis (pendência já existe, retry necessário)
- **error**: Erros que requerem atenção (exceções, falhas de integração)

### Configuração

Configure o nível de log via variável de ambiente `LOG_LEVEL`:

```bash
# Desenvolvimento (mostra todos os logs incluindo debug)
LOG_LEVEL=debug npm run start:dev

# Produção (mostra apenas log, warn e error)
LOG_LEVEL=log npm run start:prod

# Apenas warnings e errors
LOG_LEVEL=warn npm run start:prod
```

Adicione ao seu arquivo `.env`:
```bash
# Log Level (debug, log, warn, error)
LOG_LEVEL=debug
```

Valores possíveis: `debug`, `log`, `warn`, `error`

### Uso no Código

Todos os services utilizam o Logger do NestJS com contexto específico:

```typescript
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class MyService {
  private readonly logger = new Logger(MyService.name);

  async myMethod(processoId: string) {
    // Log de operação normal com contexto estruturado
    this.logger.log('Processando citação', { 
      processoId, 
      operation: 'processCitacao' 
    });

    // Log de debug para desenvolvimento
    this.logger.debug('Valores recebidos', { 
      processoId, 
      params: data 
    });

    try {
      // operação
    } catch (error) {
      // Log de erro com stack trace
      this.logger.error(
        `Erro ao processar citação: ${error.message}`,
        error.stack,
        { processoId, operation: 'processCitacao' }
      );
      throw error;
    }
  }
}
```

### Contexto Estruturado

Os logs incluem contexto estruturado para facilitar busca e análise:

```typescript
// ✅ Bom: contexto estruturado
this.logger.log('Citação cadastrada', { 
  processoId: '123456',
  status: 'success',
  operation: 'cadastrarCitacao'
});

// ❌ Evitar: string concatenada
this.logger.log('Citação cadastrada para processo 123456');
```

### Monitoramento

Em produção, configure `LOG_LEVEL=log` para reduzir volume de logs e melhorar performance. Use `LOG_LEVEL=debug` apenas em desenvolvimento ou para troubleshooting específico.

## Observações
- Processors apenas delegam lógica para os services (seguindo SOLID)
- Polling automático garante reprocessamento de pendências
- Sistema resiliente: se processo não existir, fica pendente até existir
- Logs estruturados com Logger do NestJS para monitoramento e debug
- Configuração de ambiente permite diferentes configurações para dev/prod
- Integração com IILEX API para verificação robusta de processos 