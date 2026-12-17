# Resumo do Projeto: API Automação Grupo Acme - Iilex

## 📋 Visão Geral

Este projeto é uma **API de automação** desenvolvida em **NestJS** que integra o **Grupo Acme** com o sistema **Iilex** de documentação jurídica. O objetivo principal é automatizar o processamento e envio de documentos judiciais capturados diariamente, utilizando inteligência artificial para extrair campos relevantes e enviá-los automaticamente ao sistema Iilex.

## 🎯 Objetivo Principal

Automatizar completamente o fluxo de processamento de documentos judiciais relacionados aos CNPJs do Grupo Acme, desde a captura até o envio para o sistema Iilex, eliminando a necessidade de intervenção manual.

## 🏗️ Arquitetura e Tecnologias

### Stack Tecnológica
- **Framework**: NestJS (Node.js)
- **Linguagem**: TypeScript
- **Banco de Dados**: Oracle Database
- **ORM**: TypeORM
- **Cache**: Cache Manager
- **Agendamento**: @nestjs/schedule
- **HTTP Client**: Axios
- **Containerização**: Docker

### Estrutura do Projeto
```
src/
├── modules/           # Módulos principais da aplicação
│   ├── acme/        # Módulo principal - fluxo de automação
│   ├── iilex/        # Integração com sistema Iilex
│   ├── citacao/      # Gestão de citações
│   ├── cadastro/     # Cadastro de partes
│   ├── agenda/       # Gestão de agenda
│   └── vinculados/   # Processos vinculados
├── database/         # Configuração e entidades do banco
├── utils/           # Utilitários e adaptadores
├── config/          # Configurações da aplicação
└── common/          # Serviços comuns (logging)
```

## 🔧 Módulos Principais

### 1. **Acme Module** (`src/modules/acme/`)
- **Função**: Módulo central que orquestra todo o fluxo de automação
- **Responsabilidades**:
  - Processamento de documentos capturados
  - Validação de dados judiciais
  - Cadastro automático de partes (autor, réu, advogado)
  - Conversão de valores para IDs do Iilex
  - Inserção de documentos no sistema Iilex
  - Gestão de status e logs

### 2. **Iilex Module** (`src/modules/iilex/`)
- **Função**: Interface com o sistema Iilex
- **Responsabilidades**:
  - Consulta de módulos e configurações
  - Inserção de documentos
  - Envio de histórico e arquivos
  - Gestão de partes processuais
  - Verificação de existência de processos

### 3. **Citação Module** (`src/modules/citacao/`)
- **Função**: Gestão específica de citações
- **Responsabilidades**:
  - Processamento de documentos de citação
  - Integração com sistema de citações

### 4. **Cadastro Module** (`src/modules/cadastro/`)
- **Função**: Cadastro de entidades
- **Responsabilidades**:
  - Cadastro de pessoas físicas e jurídicas
  - Gestão de advogados
  - Validação de dados

## 🔄 Fluxo de Processamento

### 1. **Captura de Documentos**
- Documentos são capturados diariamente dos CNPJs do Grupo Acme
- Processados por IA para extração de campos relevantes

### 2. **Validação e Preparação**
- Validação de dados obrigatórios
- Verificação de existência no sistema Iilex
- Preparação de dados para inserção

### 3. **Cadastro de Partes**
- Cadastro automático de autor, réu e advogado
- Atualização de dados judiciais com IDs das partes

### 4. **Conversão de Valores**
- Conversão de valores descritivos para IDs do Iilex
- Mapeamento de campos e subcampos

### 5. **Inserção no Iilex**
- Inserção do processo principal
- Criação de histórico
- Anexação de documentos
- Cadastro de partes processuais

## 🗄️ Banco de Dados

### Conexões Oracle
- **Database Principal**: Para operações da aplicação
- **Database Getter**: Para captura de documentos

### Entidades Principais
- `CapturedDocuments`: Documentos capturados
- `DocumentLog`: Logs de processamento
- `DocumentStatus`: Status dos documentos
- `Database`: Configurações de banco

## ⚙️ Configuração e Ambiente

### Variáveis de Ambiente
```env
ENVIRONMENT=homolog|production
PORT=9700

# Database Principal
PROD_DATABASE_HOST=
PROD_DATABASE_SID=
PROD_DATABASE_USER=
PROD_DATABASE_PASSWORD=
PROD_DATABASE_SCHEMA=

# Database Getter
PROD_DATABASE_GETTER_HOST=
PROD_DATABASE_GETTER_SID=
PROD_DATABASE_GETTER_USER=
PROD_DATABASE_GETTER_PASSWORD=
PROD_DATABASE_GETTER_SCHEMA=

# Iilex
PROD_IILEX_URL=
PROD_IILEX_USERNAME=
PROD_IILEX_PASSWORD=
```

### Ambientes Suportados
- **Homologação**: Para testes, sem envio real de documentos
- **Produção**: Ambiente real com envio efetivo para Iilex

## 🚀 Execução

### Desenvolvimento
```bash
npm install
npm run start:dev
```

### Docker
```bash
docker-compose build && docker-compose up
```

## 📊 Rotas Disponíveis

### Rotas de Teste
- `GET /database/test` - Lista documentos processados pela IA
- `POST /acme/test?idDocumento={id}` - Envia documento específico para Iilex

### Automação
- Todo o processo é automatizado via agendamento
- Não requer intervenção manual

## 🔒 Segurança e Controle

### Lista de Bloqueio
- Documentos específicos podem ser bloqueados para envio
- Controle via código para evitar processamento indesejado

### Logs e Monitoramento
- Sistema de logging estruturado
- Rastreamento de operações
- Status de processamento em tempo real

## 🧪 Testes

### Estrutura de Testes
- Testes unitários para cada módulo
- Fixtures para dados de teste
- Cobertura de código com Jest

## 📈 Benefícios

1. **Automação Completa**: Elimina intervenção manual no processamento
2. **Eficiência**: Processamento em lote de documentos
3. **Rastreabilidade**: Logs detalhados de todas as operações
4. **Confiabilidade**: Validações e verificações em cada etapa
5. **Escalabilidade**: Arquitetura modular e extensível

## 👥 Contato

**Desenvolvedor**: Eduardo Marques

---

*Este projeto representa uma solução robusta para automação de processos judiciais, integrando sistemas legados com tecnologias modernas para otimizar o fluxo de trabalho do Grupo Acme.* 