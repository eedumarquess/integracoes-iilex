# Configuração do Postman para Acme Orchestrator

## Arquivos Criados

1. **`Acme_Orchestrator_API.postman_collection.json`** - Coleção com todos os endpoints da API
2. **`Acme_Orchestrator_Environment.postman_environment.json`** - Ambiente com variáveis de configuração

## Como Importar no Postman

### 1. Importar a Coleção
1. Abra o Postman
2. Clique em "Import" (canto superior esquerdo)
3. Arraste o arquivo `Acme_Orchestrator_API.postman_collection.json` ou clique em "Upload Files"
4. Selecione o arquivo e clique em "Import"

### 2. Importar o Ambiente
1. No Postman, vá em "Environments" (canto superior esquerdo)
2. Clique em "Import"
3. Arraste o arquivo `Acme_Orchestrator_Environment.postman_environment.json`
4. Clique em "Import"

### 3. Selecionar o Ambiente
1. No canto superior direito do Postman, selecione "Acme Orchestrator Environment"
2. Agora todas as requisições usarão as variáveis configuradas

## Endpoints Disponíveis

### 1. Citações

#### POST /citacao
**Descrição:** Cadastra uma nova citação judicial

**URL:** `{{base_url}}/citacao`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "processoId": "123456",
  "dataRecebimento": "2024-01-15T10:30:00Z",
  "formaRecebimento": "CARTORIO"
}
```

**Campos:**
- `processoId` (string): ID do processo judicial
- `dataRecebimento` (Date): Data e hora do recebimento da citação
- `formaRecebimento` (string): Forma como a citação foi recebida (ex: CARTORIO, EMAIL, etc.)

**Resposta de Sucesso:**
```json
{
  "message": "Citação enviada para processamento",
  "data": {
    "processoId": "123456",
    "dataRecebimento": "2024-01-15T10:30:00Z",
    "formaRecebimento": "CARTORIO"
  }
}
```

### 2. Processos Vinculados

#### POST /processo-vinculado
**Descrição:** Cria um vínculo entre dois processos

**URL:** `{{base_url}}/processo-vinculado`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "processoOriginalId": "123456",
  "novoProcessoId": "789012"
}
```

**Campos:**
- `processoOriginalId` (string): ID do processo original
- `novoProcessoId` (string): ID do novo processo a ser vinculado

**Resposta de Sucesso:**
```json
{
  "message": "Processo vinculado enviado para processamento",
  "data": {
    "processoOriginalId": "123456",
    "novoProcessoId": "789012"
  }
}
```

## Variáveis de Ambiente

### Configuração Padrão (Development)
- `base_url`: http://localhost:3000
- `api_cadastro_url`: http://localhost:8080
- `iilex_url`: http://localhost:8081
- `redis_host`: localhost
- `redis_port`: 6379

### Para Produção
Edite as variáveis no ambiente do Postman:
- `base_url`: https://seu-dominio.com
- `api_cadastro_url`: https://api-producao.com
- `iilex_url`: https://iilex-producao.com

## Exemplos de Uso

### Exemplo 1: Cadastrar Citação
```bash
curl -X POST http://localhost:3000/citacao \
  -H "Content-Type: application/json" \
  -d '{
    "processoId": "PROC-2024-001",
    "dataRecebimento": "2024-01-15T10:30:00Z",
    "formaRecebimento": "CARTORIO"
  }'
```

### Exemplo 2: Criar Vínculo de Processo
```bash
curl -X POST http://localhost:3000/processo-vinculado \
  -H "Content-Type: application/json" \
  -d '{
    "processoOriginalId": "PROC-2024-001",
    "novoProcessoId": "PROC-2024-002"
  }'
```

## Fluxo de Processamento

### Citações
1. **Recebe dados** via POST /citacao
2. **Verifica se processo existe** na base Oracle
3. **Se existir:** Cadastra na API original
4. **Se não existir:** Salva como pendência
5. **Polling automático:** A cada 5 minutos verifica pendências

### Processos Vinculados
1. **Recebe dados** via POST /processo-vinculado
2. **Verifica se processo original existe** na base Oracle
3. **Se existir:** Cria vínculo na API original
4. **Se não existir:** Salva como pendência
5. **Polling automático:** A cada 5 minutos verifica pendências

## Tratamento de Erros

### Erro: Processo não encontrado
```json
{
  "error": "Processo 123456 não encontrado. Pendência salva."
}
```

### Erro: API original indisponível
```json
{
  "error": "Erro ao cadastrar citação: Connection refused"
}
```

## Monitoramento

- **Logs:** Verifique o console da aplicação para logs detalhados
- **Redis:** Use Redis CLI para monitorar filas: `redis-cli`
- **Oracle:** Verifique as tabelas de pendências:
  - `acme_citacoes_pendentes`
  - `acme_vinculos_pendentes`

## Dicas de Uso

1. **Teste com dados válidos:** Use IDs de processos que existem na base
2. **Monitore logs:** Acompanhe o console para entender o fluxo
3. **Verifique pendências:** Use Redis para ver jobs na fila
4. **Ambiente de desenvolvimento:** Use localhost para testes
5. **Produção:** Configure URLs corretas no ambiente do Postman 