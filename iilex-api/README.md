# API Automação Grupo Acme - Iilex
## Introdução:
Essa integração tem como objetivo criar uma automatização de todos documentos relacionados ao Grupo Acme junto ao sistema Iilex de documentação. Diariamente capturamos processos atrelados aos CNPJs do grupo Acme, direcionando os mesmos para uma IA, retirando os principais campos para envio automatico ao sistema Iilex.

## Instalação e configuração
- Configuração do ambiente (variáveis de ambiente):
É necessário criar um arquivo chamado ".env" com o seguinte contéudo
```
ENVIRONMENT=
PORT=
```
Explicações das seguintes variaveis:
ENVIRONMENT cuida do ambiente que iremos trabalhar, ela aceita os valores "homolog" e "production";
PORT cuida da porta onde a api será hospedada, por padrão é usada a porta 3000

- É necessaria a instalação do Node.JS e NPM:
Você pode instalar pelo [site oficial do NodeJS](https://nodejs.org)

- Após instalação dos mesmos, deve instalar a CLI do NestJS:
```npm install -g @nestjs/cli```

- Instalar bibliotecas necessárias na pasta, necessário estar na pasta do projeto:
```npm install```

- O projeto pode ser iniciado com a seguinte linha de comando:
```npm start:dev```

- Caso você tenha o docker instalado, você também pode iniciar com o seguinte comando:
```docker-compose build && docker-compose up```

## Estrutura do projeto:
Todos os arquivos estão organizados dentro da pasta src, nela temos as principais:
- Acme: Módulo principal com todo fluxo principal da aplicação
- Iilex: Módulo que contém todas as rotas de processos relacionados a Iilex
- Citação: Módulo que cuida da parte de citação no sistema Iilex
- Vinculados: Módulo que cuida da parte de processos vinculados no sistema Iilex
- Database: Módulo que contém as queries utilizadas no fluxo principal
- Utils: Pasta que contém funções necessárias para o fluxo principal

## Rotas Disponíveis
Hoje todo processo é feito automatizado, sem necessidade do usuário ter que enviar ou processar algum documento, porém algumas rotas estão abertas para testes manuais e integração com microsserviços:

### Rotas de Teste (Manuais)
- GET /database/test - Você pode ver todos os documentos já processados pela IA que estão prontos para serem mandados
- POST /acme/test?idDocumento={idDocumento} - Manda para iilex o documento formatado, em idDocumento é necessário mandar o numero de processo no manager que você pode capturar na rota acima, /database/test

### Rotas de Processamento (Microsserviços)
- POST /citacao - Processa citações no sistema Iilex
  ```bash
  curl -X POST http://localhost:9702/citacao \
    -H "Content-Type: application/json" \
    -d '{
      "processoId": "123456",
      "dataRecebimento": "2024-01-15T10:30:00Z",
      "formaRecebimento": "CARTORIO",
      "document": {...},
      "idManager": "manager123"
    }'
  ```

- POST /processo-vinculado - Processa processos vinculados no sistema Iilex
  ```bash
  curl -X POST http://localhost:9702/processo-vinculado \
    -H "Content-Type: application/json" \
    -d '{
      "processoOriginalId": "123456",
      "novoProcessoId": "789012",
      "document": {...},
      "idManager": "manager123"
    }'
  ```

### Funcionalidades dos Módulos

#### Módulo Citação
- **Processamento de citações**: Verifica se processo existe no Iilex e decide entre atualizar existente ou enviar para captura
- **Integração com Iilex**: Atualiza dados do processo e envia histórico
- **Mapeamento de tribunais**: Identifica tribunal e portal baseado no número do processo
- **Atualização de status**: Via HTTP para integração com microsserviços

#### Módulo Vinculados
- **Processamento de processos vinculados**: Similar ao módulo de citação, mas focado em processos vinculados
- **Verificação de existência**: Consulta se processo vinculado já existe no Iilex
- **Envio para captura**: Para processos novos que não existem no sistema
- **Integração HTTP**: Rota disponível para microsserviços

caso queira mudar o ambiente/base de dados que processos estão caindo, basta mudar no .env a variavel ENVIRONMENT=, os valores aceitos hojes são "production" e "homolog". Em "homolog" nenhum documento sai da view, você pode ir no sistema de homologação da Iilex e deletar os mesmos para teste.

## Logging

Este projeto utiliza o **DatabaseLoggerService** customizado que persiste logs em banco de dados e também exibe no console.

### Níveis de Log

O sistema suporta os seguintes níveis de log:

- **debug**: Informações detalhadas de desenvolvimento (valores de variáveis, fluxo de execução, URLs de requisições)
- **log**: Eventos normais de operação (documento processado, operação concluída)
- **warn**: Situações anormais mas recuperáveis (documento já existe, retry necessário)
- **error**: Erros que requerem atenção (exceções, falhas de integração, erros de API)

### Configuração

Configure o nível de log via variável de ambiente `LOG_LEVEL` no arquivo `.env`:

```bash
# Desenvolvimento (mostra todos os logs incluindo debug)
LOG_LEVEL=debug

# Produção (mostra apenas log, warn e error)
LOG_LEVEL=log

# Apenas warnings e errors
LOG_LEVEL=warn
```

Valores possíveis: `debug`, `log`, `warn`, `error`

### Uso no Código

Todos os services utilizam o DatabaseLoggerService com contexto específico:

```typescript
import { Injectable } from '@nestjs/common';
import { DatabaseLoggerService } from '../database/database-logger.service';

@Injectable()
export class MyService {
  constructor(
    private readonly logger: DatabaseLoggerService,
  ) {
    this.logger.setContext('MyService');
  }

  async myMethod(npu: string) {
    // Log de operação normal com contexto estruturado
    this.logger.log('Processando documento', undefined, [{
      npu,
      operation: 'processDocument',
      status: 'started'
    }]);

    // Log de debug para desenvolvimento
    this.logger.debug('Valores recebidos', undefined, [{
      npu,
      params: data
    }]);

    try {
      // operação
      this.logger.log('Documento processado com sucesso', undefined, [{
        npu,
        operation: 'processDocument',
        status: 'success'
      }]);
    } catch (error) {
      // Log de erro com stack trace
      this.logger.error(
        `Erro ao processar documento: ${error.message}`,
        error.stack,
        [{ npu, operation: 'processDocument', error: error.message }]
      );
      throw error;
    }
  }
}
```

### Contexto Estruturado

Os logs incluem contexto estruturado (terceiro parâmetro como array de objetos) para facilitar busca e análise:

```typescript
// ✅ Bom: contexto estruturado
this.logger.log('Documento enviado para Iilex', undefined, [{
  npu: '0001234-56.2024.8.26.0100',
  idDocumento: 'doc123',
  operation: 'sendToIilex',
  status: 'success'
}]);

// ❌ Evitar: string concatenada sem contexto
this.logger.log('Documento doc123 enviado');
```

### Persistência em Banco de Dados

O DatabaseLoggerService salva automaticamente todos os logs na tabela `document_logs` do banco de dados. Isso permite:

- Auditoria completa de operações
- Análise histórica de erros
- Rastreamento de documentos processados
- Troubleshooting de problemas em produção

### Queries Úteis para Consultar Logs

```sql
-- Erros nas últimas 24 horas
SELECT * FROM document_logs 
WHERE level = 'error' 
AND timestamp > SYSDATE - 1
ORDER BY timestamp DESC;

-- Logs de um documento específico
SELECT * FROM document_logs 
WHERE metadata LIKE '%"npu":"0001234-56.2024.8.26.0100"%'
ORDER BY timestamp DESC;

-- Operações por tipo (últimas 24h)
SELECT 
  JSON_VALUE(metadata, '$[0].operation') as operation,
  COUNT(*) as total
FROM document_logs 
WHERE timestamp > SYSDATE - 1
  AND metadata IS NOT NULL
GROUP BY JSON_VALUE(metadata, '$[0].operation')
ORDER BY total DESC;

-- Documentos com erro
SELECT DISTINCT 
  JSON_VALUE(metadata, '$[0].npu') as npu,
  JSON_VALUE(metadata, '$[0].idDocumento') as idDocumento
FROM document_logs 
WHERE level = 'error'
  AND timestamp > SYSDATE - 7
  AND metadata IS NOT NULL;

-- Logs por nível (últimas 24h)
SELECT level, COUNT(*) as total
FROM document_logs 
WHERE timestamp > SYSDATE - 1
GROUP BY level
ORDER BY total DESC;

-- Últimos erros com stack trace
SELECT 
  message,
  context,
  stack_trace,
  metadata,
  timestamp
FROM document_logs 
WHERE level = 'error'
  AND stack_trace IS NOT NULL
ORDER BY timestamp DESC
FETCH FIRST 10 ROWS ONLY;
```

### Monitoramento

Em produção:
- Configure `LOG_LEVEL=log` para reduzir volume de logs e melhorar performance
- Use `LOG_LEVEL=debug` apenas para troubleshooting específico
- Monitore a tabela `document_logs` regularmente para identificar padrões de erro
- Configure alertas baseados em logs de nível `error`

### Performance

O DatabaseLoggerService executa o salvamento de logs em background (não bloqueante), garantindo que o logging não impacte a performance da aplicação.

## Referências e Contato
Qualquer dúvida ou alteração pode resolvida pelo meu email:
eedumarquess@gmail.com
