# 📚 Documentação do Acme Orchestrator

Esta pasta contém toda a documentação e arquivos de configuração para o Acme Orchestrator.

## 📁 Estrutura de Arquivos

```
docs/
├── README.md                                    # Este arquivo - Guia da documentação
├── Acme_Orchestrator_API.postman_collection.json    # Coleção Postman da API
├── Acme_Orchestrator_Environment.postman_environment.json  # Ambiente Postman
└── POSTMAN_SETUP.md                            # Guia de configuração do Postman
```

## 🚀 Como Usar

### 1. **Configuração do Postman**
- Importe a coleção: `Acme_Orchestrator_API.postman_collection.json`
- Importe o ambiente: `Acme_Orchestrator_Environment.postman_environment.json`
- Siga o guia completo em: `POSTMAN_SETUP.md`

### 2. **Endpoints Disponíveis**
- **POST /citacao** - Cadastrar citação judicial
- **POST /processo-vinculado** - Criar vínculo entre processos

### 3. **Ambientes Configurados**
- **Desenvolvimento:** `http://localhost:3000`
- **Produção:** Configure as variáveis no ambiente do Postman

## 📋 Arquivos de Documentação

### `Acme_Orchestrator_API.postman_collection.json`
Coleção completa do Postman com todos os endpoints da API:
- ✅ Endpoints organizados por funcionalidade
- ✅ Exemplos de payload para cada operação
- ✅ Descrições detalhadas de cada endpoint
- ✅ Configuração de headers e body

### `Acme_Orchestrator_Environment.postman_environment.json`
Ambiente do Postman com variáveis configuradas:
- ✅ Base URL configurável
- ✅ URLs para APIs externas
- ✅ Configurações Redis
- ✅ Variáveis para diferentes ambientes

### `POSTMAN_SETUP.md`
Guia completo de configuração e uso:
- ✅ Instruções de importação
- ✅ Documentação detalhada dos endpoints
- ✅ Exemplos de uso com curl
- ✅ Fluxo de processamento
- ✅ Tratamento de erros
- ✅ Dicas de monitoramento

## 🔧 Configuração Rápida

1. **Importar no Postman:**
   ```bash
   # Abra o Postman e importe os arquivos:
   # 1. Acme_Orchestrator_API.postman_collection.json
   # 2. Acme_Orchestrator_Environment.postman_environment.json
   ```

2. **Selecionar Ambiente:**
   - No canto superior direito do Postman
   - Selecione "Acme Orchestrator Environment"

3. **Testar Endpoints:**
   - Use os exemplos pré-configurados
   - Modifique os payloads conforme necessário

## 📖 Documentação Relacionada

- **README.md** (raiz do projeto): Documentação geral do projeto
- **env.example**: Exemplo de configuração de variáveis de ambiente
- **package.json**: Dependências e scripts do projeto

## 🎯 Próximos Passos

1. Configure as variáveis de ambiente no Postman
2. Teste os endpoints com dados válidos
3. Monitore os logs da aplicação
4. Configure para produção quando necessário

---

**📝 Nota:** Todos os arquivos nesta pasta são específicos para configuração e teste da API. Para documentação técnica do código, consulte o README.md na raiz do projeto. 