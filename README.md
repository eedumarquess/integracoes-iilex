# integracoes-iilex

Automação do cadastro de processos judiciais num sistema de gestão jurídica (**Iilex**), feita para o jurídico de um grupo financeiro. Todo dia o sistema captura os processos em que empresas do grupo são parte, uma IA extrai os campos principais de cada petição inicial, e a API cadastra processo, partes, advogados, pedidos, agenda e histórico no Iilex, sem digitação manual.

> **Sobre a anonimização:** este é um projeto real de trabalho, publicado como portfólio. O nome do cliente foi trocado por **Acme**, as empresas do grupo viraram "Empresa Alfa/Beta/Gama" e todos os dados de processos, pessoas, documentos e infraestrutura são fictícios. O histórico de commits foi descartado: o repositório começa num único commit já anonimizado.

## O problema

O jurídico recebia todo dia citações e petições, que alguém precisava ler e cadastrar à mão no Iilex: dados do processo, réus (com regras próprias para as empresas do grupo), advogados da parte contrária, pedidos, audiências e o PDF da inicial. Era um trabalho lento, sujeito a erro e caro de escalar.

## A solução

```
captura (Kurier) ──► fila de documentos ──► IA extrai campos ──► iilex-api ──► Iilex
                                                                    ▲
                     iilex-orchestrator (BullMQ/Redis) ─────────────┘
                     citações e processos vinculados pendentes
```

| Pasta | O que é |
|---|---|
| [`iilex-api/`](iilex-api/README.md) | API NestJS que valida o documento extraído e faz o cadastro completo no Iilex. Módulos: `acme` (fluxo principal), `cadastro`, `citacao`, `vinculados`, `agenda`, `iilex`. |
| [`iilex-orchestrator/`](iilex-orchestrator/docs/README.md) | Microsserviço com filas BullMQ que consulta pendências (citações, processos vinculados) e dispara o processamento na API. Endpoints `POST /citacao` e `POST /processo-vinculado`; coleção Postman em `docs/`. |

## Destaques técnicos

- **Clean Architecture por camadas** (`domain`, `application`, `infrastructure`, `modules`), com portas e adaptadores entre o domínio e o Iilex, o banco e o sistema de arquivos. A refatoração do código legado foi feita módulo a módulo, com *change requests* documentados em [`iilex-api/docs/change-requests/`](iilex-api/docs/change-requests).
- **Regras de domínio isoladas e testáveis**: identificação de réus fixos por palavra-chave (com normalização de acentos e espaços), classificação funcionário/terceiro, justiça estadual/trabalhista e verificação de campos obrigatórios.
- **Idempotência e concorrência**: lock por processo para evitar cadastros duplicados quando o mesmo documento chega mais de uma vez.
- **Migração de Oracle para PostgreSQL** via TypeORM, com Docker para subir os dois bancos localmente ([docs](iilex-api/docs/oracle_to_postgresql_clean_architecture.md)).
- **Logs estruturados com LGPD em mente**: correlation id por requisição, persistência de logs em banco, sanitização de CPF/CNPJ/e-mail/telefone e logs de auditoria criptografados.
- **Testes**: 50 suítes e 224 testes Jest na `iilex-api`; CI no GitHub Actions (lint, testes e build).

## Stack

TypeScript · NestJS · TypeORM · PostgreSQL / Oracle · BullMQ + Redis · Jest · Docker · GitHub Actions

## Rodando localmente

Cada projeto tem seu próprio `.env` (ver [`iilex-api/docs/ENV_LOCAL_EXAMPLE.md`](iilex-api/docs/ENV_LOCAL_EXAMPLE.md) e [`iilex-orchestrator/env.example`](iilex-orchestrator/env.example)) e `docker-compose`.

```bash
cd iilex-api
npm ci
npm test
docker compose -f docker-compose.local.yml up -d   # PostgreSQL local
npm run start:dev
```

Para integrar de verdade é preciso acesso a uma instância do Iilex; sem ela, os testes cobrem os fluxos com dublês das portas.

## Documentação

- [`iilex-api/docs/`](iilex-api/docs): arquitetura de banco e logs, migração Oracle → PostgreSQL, refatoração por camadas, fluxo de processos trabalhistas e regras de classificação.
- [`docs/archive-grupo-acme-legacy/`](docs/archive-grupo-acme-legacy): resumo do código legado, antes da refatoração.
- [`AGENTS.md`](AGENTS.md): convenções do repositório para agentes de código (Claude Code, Codex, Cursor).
