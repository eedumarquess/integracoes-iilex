# Fluxo de Processos Trabalhistas na API - Integração Acme/IILEX

## 1. Introdução

Este documento descreve o fluxo completo de processamento de **processos trabalhistas** na API de integração Acme/IILEX. Os processos trabalhistas possuem características específicas que os diferenciam de outros tipos de processos (Cível, Estaduais, etc.), incluindo tratamento especial de pedidos, configurações de agenda diferenciadas e responsáveis específicos.

## 2. Identificação de Processos Trabalhistas

### 2.1. Critério de Identificação

Um processo é identificado como **trabalhista** quando o campo `JUSTIÇA` do documento judicial possui o valor **`'3'`**:

```typescript
if (documentJudicial.JUSTIÇA === '3') {
  // Processo Trabalhista
}
```

### 2.2. Localização da Identificação

A identificação ocorre em múltiplos pontos do fluxo:

- **`AcmeService.sendDocumentToIilex`**: Verifica se é trabalhista para chamar o processamento específico
- **`ProcessoAdapter.adapter`**: Aplica configurações específicas durante a adaptação dos dados
- **`AgendaService.sendAgendaAutomatization`**: Identifica para aplicar regras de agenda específicas

## 3. Fluxo Completo de Processamento

### 3.1. Ponto de Entrada

O processamento de processos trabalhistas segue o mesmo ponto de entrada dos demais processos:

- **Endpoint:** `POST /acme/test?idDocumento={id}`
- **Endpoint Alternativo:** `POST /acme/sender` (processa todos os documentos)
- **Controller:** `AcmeController`
- **Método Principal:** `AcmeService.sendDocumentToIilex(idDocumento)`

### 3.2. Etapas do Fluxo Principal

#### Etapa 1: Obtenção e Parsing do Documento

```61:64:grupo-acme-iilex-automacao/src/modules/acme/acme.service.ts
  async sendDocumentToIilex(idDocumento: string) {
    const logger = this.getLogger();
    let document = await this.getDocumentById(idDocumento);
    const { documentJudicial, partesProcessuais } = this.parseDocumentData(document);
```

- Busca o documento no banco de dados pelo `idDocumento`
- Faz o parse dos campos `PROCESSOJUDICIAL` e `PARTESPROCESSUAIS` (JSON)

#### Etapa 2: Validação Inicial

```75:78:grupo-acme-iilex-automacao/src/modules/acme/acme.service.ts
    try {
      await this.databaseService.createDocumentStatus(npu, Status.PENDENTE);
      this.validateDocument(documentJudicial, document.ID_DOCUMENTO);

      const shouldContinueForSpecialDocuments = await this.handleSpecialDocumentTypes(documentJudicial, document, logPayload, npu);
```

- Valida campos obrigatórios (`N_PROCESSO`, `AUTOR`, `REUPRINCIPAL`)
- Valida formato do NPU (Número Processo Unificado)
- Verifica se é documento especial (citação/vinculado)

#### Etapa 3: Verificação de Existência no IILEX

```91:106:grupo-acme-iilex-automacao/src/modules/acme/acme.service.ts
      const exists = await this.validateAndPrepareDocumentForIilex(documentJudicial, idDocumento);

      if (exists) {
        const message = `Processo ${npu} já existe no sistema Iilex.`;
        logger.warn(message, 'AcmeService', [
          { ...logPayload, operation: 'validateAndPrepareDocumentForIilex_exists' },
        ]);
        
        await this.releaseGlobalLock(npu);
        
        if (this.configService.get<string>('NODE_ENV') === 'production') {
          await this.databaseService.updateStatusToProcessoJaCadastrado(idDocumento);
        }
        
        throw new BadRequestException(message);
      }
```

- Adquire lock global para evitar processamento simultâneo
- Verifica se o processo já existe no IILEX
- Se existir, interrompe o fluxo e retorna erro

#### Etapa 4: Cadastro das Partes Processuais

```121:134:grupo-acme-iilex-automacao/src/modules/acme/acme.service.ts
      logger.log(`Iniciando cadastro/busca de partes.`, 'AcmeService', [
        { ...logPayload, operation: 'registerParties_start' },
      ]);

      const { autorCadastrado, reuCadastrado, advogadoCadastrado } =
        await this.registerParties(documentJudicial, partesProcessuais);

      this.databaseService.updateDocumentStatus(npu, Status.CADASTRO_PARTES);

      logger.debug?.(
        `IDs partes: Autor=${JSON.stringify(autorCadastrado)}, Réu=${JSON.stringify(reuCadastrado)}, Advogado=${JSON.stringify(advogadoCadastrado)}`,
        'AcmeService',
        [{ ...logPayload }],
      );
```

- Cadastra/busca Autor no IILEX (Módulo 15 - Cadastro)
- Cadastra/busca Réu no IILEX
- Cadastra/busca Advogado no IILEX
- Atualiza status para `CADASTRO_PARTES`

#### Etapa 5: Atualização dos Dados do Documento

```136:147:grupo-acme-iilex-automacao/src/modules/acme/acme.service.ts
      this.updateDocumentJudicialData(
        documentJudicial,
        autorCadastrado,
        reuCadastrado,
        advogadoCadastrado,
      );
      
      logger.log(
        `Dados do documento judicial atualizados com IDs das partes.`,
        'AcmeService',
        [{ ...logPayload, operation: 'updateDocumentData_success' }],
      );
```

- Atualiza o documento com os IDs das partes cadastradas
- Define o réu principal (com lógica especial para ambientes)
- Formata a classe do processo

#### Etapa 6: Conversão de Valores para IDs IILEX

```149:156:grupo-acme-iilex-automacao/src/modules/acme/acme.service.ts
      this.databaseService.updateDocumentStatus(npu, Status.PROCESSANDO_ILLEX);
      logger.log(`Iniciando conversão de valores para IDs IILEX.`, 'AcmeService', [
        { ...logPayload, operation: 'changeValuesToIilexAPI_start' },
      ]);
      await this.changeValuesToIilexAPI(documentJudicial);
      logger.log(`Valores convertidos para IDs IILEX.`, 'AcmeService', [
        { ...logPayload, operation: 'changeValuesToIilexAPI_success' },
      ]);
```

- Converte valores legíveis (ex: "Trabalhista") para IDs do IILEX
- Utiliza cache para otimizar consultas de configuração
- Atualiza campos como: Justiça, Classe, Fase, etc.

#### Etapa 7: Preparação dos Parâmetros para IILEX

```158:166:grupo-acme-iilex-automacao/src/modules/acme/acme.service.ts
      const { params, paramsHistorico, paramsPartesProcessuais } =
        this.prepareIilexParams(
          documentJudicial,
          autorCadastrado,
          reuCadastrado,
        );
      logger.log(`Parâmetros para inserção no IILEX preparados.`, 'AcmeService', [
        { ...logPayload, operation: 'prepareIilexParams_success' },
      ]);
```

- Utiliza `ProcessoAdapter` para adaptar os dados ao formato IILEX
- **Aqui ocorre a aplicação das configurações específicas para trabalhistas** (ver seção 4)

#### Etapa 8: Inserção do Processo no IILEX

```168:187:grupo-acme-iilex-automacao/src/modules/acme/acme.service.ts
      logger.log(
        `Iniciando inserção do documento no IILEX (Módulo Judicial).`,
        'AcmeService',
        [{ ...logPayload, operation: 'insertDocumentIntoIilex_start' }],
      );

      const insertIntoModule = await this.insertDocumentIntoIilex(params, idDocumento);

      this.databaseService.updateDocumentStatus(npu, Status.CONCLUIDO);
      logger.log(
        `Documento inserido no IILEX com sucesso. ID Externo: ${insertIntoModule?.id}`,
        'AcmeService',
        [
          {
            ...logPayload,
            operation: 'insertDocumentIntoIilex_success',
            idExterno: insertIntoModule?.id,
          },
        ],
      );
```

- Insere o processo no Módulo 1 (Judicial) do IILEX
- Retorna o ID do processo criado
- Atualiza status para `CONCLUIDO`

#### Etapa 9: Operações Pós-Inserção

```189:201:grupo-acme-iilex-automacao/src/modules/acme/acme.service.ts
      // --- Operações Pós-Inserção ---
      logger.log(`Iniciando operações pós-inserção (Histórico, Partes, Status DB).`, 'AcmeService', [ { ...logPayload, operation: 'handlePostInsert_start' } ]);

      await this.handlePostInsertOperations(
        insertIntoModule,
        paramsHistorico,
        documentJudicial.PATH,
        paramsPartesProcessuais,
        document.ID_DOCUMENTO,
        params
      );

      logger.log(`Operações pós-inserção concluídas.`, 'AcmeService', [ { ...logPayload, operation: 'handlePostInsert_success' } ]);
```

As operações pós-inserção incluem:

1. **Envio de Histórico**: Adiciona entrada no histórico do processo e faz upload do documento PDF
2. **Vinculação de Partes**: Vincula autor e réu ao processo
3. **Criação de Agenda**: Cria prazos e compromissos (com regras específicas para trabalhistas - ver seção 5)
4. **Operações de Produção** (se ambiente = production):
   - Envia pasta IILEX para Manager
   - Move documento para esteira de enviados

#### Etapa 10: Processamento Específico Trabalhista (Pedidos)

```203:208:grupo-acme-iilex-automacao/src/modules/acme/acme.service.ts
      // --- Processo Trabalhista ---
      if (documentJudicial.JUSTIÇA === '3') {
        logger.log(`Iniciando processamento específico Trabalhista (Pedidos).`, 'AcmeService', [ { ...logPayload, operation: 'handleTrabalhista_start' } ]);
        // await this.handleTrabalhistaProcess(insertIntoModule, partesProcessuais, params);
        logger.log(`Processamento específico Trabalhista concluído.`, 'AcmeService', [ { ...logPayload, operation: 'handleTrabalhista_success' } ]);
      }
```

**⚠️ ATENÇÃO:** Esta etapa está **COMENTADA/DESABILITADA** no código atual. O método `handleTrabalhistaProcess` existe e está implementado, mas não é executado automaticamente.

## 4. Configurações Específicas para Processos Trabalhistas

### 4.1. Configurações Aplicadas no ProcessoAdapter

Quando um processo é identificado como trabalhista (`JUSTIÇA === '3'`), o `ProcessoAdapter` aplica as seguintes configurações:

```149:159:grupo-acme-iilex-automacao/src/utils/adapters/processo.adapter.ts
    // Se o processo for trabalhista
    if (original.JUSTIÇA === '3') {
      adaptedData.idtabaux2 = '41'; // "Escritório_Responsável" - "DE BELLIS"
      adaptedData.idtabaux5 = '12'; // "Fase" - "Inicial"
      adaptedData.texto4 =
        (original.VARA_CARTORIO && original.VARA_CARTORIO) || ''; // "Vara/Cartório"
      adaptedData.idtabaux28 =
        (original["OBJETO PRINCIPAL DA AÇÃO"] && original["OBJETO PRINCIPAL DA AÇÃO"]) || ''; // "Objeto_Principal_da_ação"
      adaptedData.idusuario1 = '19' // "Responsável_Interno"
      adaptedData.idusuario3 = '75' // Responsável_Externo
    }
```

**Configurações Aplicadas:**

| Campo | Valor | Descrição |
|-------|-------|-----------|
| `idtabaux2` | `'41'` | Escritório Responsável: **DE BELLIS** |
| `idtabaux5` | `'12'` | Fase Processual: **Inicial** |
| `texto4` | `VARA_CARTORIO` | Vara/Cartório (do documento original) |
| `idtabaux28` | `OBJETO PRINCIPAL DA AÇÃO` | Objeto Principal da Ação (do documento original) |
| `idusuario1` | `'19'` | Responsável Interno |
| `idusuario3` | `'75'` | Responsável Externo |

### 4.2. Diferenças em Relação a Outros Processos

Para processos **NÃO trabalhistas**, as configurações são diferentes:

- **Gerber** (`DESCONTOS_CONTA_BANCARIA === 'SIM'`):
  - `idtabaux2 = '29'` (Escritório Gerber)
  - `idusuario3 = '26'` (danielle.batista)

- **Mascarenhas** (`DESCONTOS_CONTA_BANCARIA === 'NÃO'` ou vazio):
  - `idtabaux2 = '80'` (Escritório Mascarenhas)
  - `idusuario3 = '84'` (negocios.juridicos)

## 5. Agenda para Processos Trabalhistas

### 5.1. Configuração de Agenda

O `AgendaService` possui uma configuração específica para processos trabalhistas:

```10:14:grupo-acme-iilex-automacao/src/modules/agenda/agenda.service.ts
  private readonly AGENDA_CONFIGS: AgendaConfig[] = [
    { idtabaux2: '80', idtabaux16: '1', nome: 'MASCARENHAS' },
    { idtabaux2: '29', idtabaux16: '1', nome: 'Gerber' },
    { idtabaux2: '41', idtabaux16: '3', nome: 'Trabalhista' }
  ];
```

### 5.2. Lógica de Envio de Agenda

Para processos trabalhistas, apenas **uma agenda** é enviada (tipo 38):

```119:128:grupo-acme-iilex-automacao/src/modules/agenda/agenda.service.ts
    const isProcessoTrabalhista = processo.idtabaux16 === '3';

    if (isProcessoTrabalhista) {
      this.logger.log('Enviando agenda para processo trabalhista', 'AgendaService', [{
        operation: 'sendAgendaAutomatization',
        idprocesso,
        npu: processo.texto1,
        nomeAgenda: config.nome
      }]);
      await this.sendAgenda(idprocesso, processo, config.nome, true);
```

**Diferenças:**

- **Trabalhistas**: Envia apenas 1 agenda (tipo 38 - Trabalhista)
- **Não Trabalhistas** (Mascarenhas/Gerber): Envia 2 agendas (tipo 37 e tipo 38)

### 5.3. Parâmetros da Agenda Trabalhista

O `AgendaAdapter` aplica parâmetros específicos quando `isTrabalhista = true`:

```36:43:grupo-acme-iilex-automacao/src/utils/adapters/agenda.adapter.ts
    const dataPrazo = isTrabalhista 
      ? this.calcularDataPrazo(this.DIAS_PRAZO_TRABALHISTA)
      : this.calcularDataPrazo(this.DIAS_PRAZO);
    const tipoAgenda = isTrabalhista ? this.TIPO_COMPROMISSO_TRABALHISTA : this.TIPO_COMPROMISSO;
```

**Configurações:**

- **Usuário Responsável**: `'19'` (para trabalhistas)
- **Tipo de Compromisso**: `'38'` (Trabalhista)
- **Prazo**: 1 dia (para trabalhistas)

## 6. Processamento de Pedidos (Desabilitado)

### 6.1. Funcionalidade Implementada

O método `handleTrabalhistaProcess` está implementado e processa pedidos trabalhistas:

```686:749:grupo-acme-iilex-automacao/src/modules/acme/acme.service.ts
  public async handleTrabalhistaProcess(
    insertIntoModule: any,
    partesProcessuais: any,
    params: any,
  ) {
    const logger = this.getLogger();
    
    if (this.configService.get<boolean>('USE_PEDIDOS_MODULE') === true) {
      logger.debug('Módulo Acme desabilitado pela configuração.', 'AcmeService', [
        { operation: 'handleTrabalhistaProcess_disabled' }
      ]);
      return;
    }

    const pedidos = partesProcessuais.PEDIDOS?.split('|').map((item) =>
      item.trim(),
    ) || [];
    const valores = partesProcessuais.VALORES?.split('|').map((item) =>
      item.trim(),
    ) || [];

    const paramsPedidos = PedidosFactory.adapter({
      idprocesso: insertIntoModule.id,
      empresa: params.idpessoa1,
      adverso: params.idpessoa2,
      n_cnj: params.texto1,
      pedidos: pedidos,
      valores: valores,
    });

    for (const params of paramsPedidos.pedidos) {
      const configuracoesPedidos =
        await this.iilexService.queryFieldsAndSettings(62);
      const pedidosLabel =
        configuracoesPedidos.modulos.modulo[0].campos.campo.find(
          (campo: { label: string }) => campo.label === 'Pedido',
        );

      const valorPedido = pedidosLabel.valores.valor.find(
        (campo) => {
          return (
            campo.label.toLowerCase() === params.idtabaux6.toLowerCase()
          );
        }
      );

      params.idtabaux6 = valorPedido.id ? valorPedido.id : null;

      const pedido = await this.iilexService.insertInModule({
        module: 'Pedidos',
        params,
      });

      logger.debug(`Pedido inserido: ${JSON.stringify(pedido)}`, 'AcmeService', [
        { operation: 'handleTrabalhistaProcess_pedidoInserted', pedidoId: pedido.id }
      ]);

      await this.iilexService.vincularPedidoComProcesso({
        idprocesso: insertIntoModule.id,
        idvinculado: pedido.id,
        idmodulovinculado: '62',
      });
    }
  }
```

### 6.2. Fluxo de Processamento de Pedidos

Quando ativado, o método:

1. **Extrai Pedidos e Valores**: Separa os pedidos e valores do campo `PARTESPROCESSUAIS` (separados por `|`)
2. **Adapta os Dados**: Utiliza `PedidosFactory` para formatar os dados
3. **Para cada Pedido**:
   - Consulta configurações do Módulo 62 (Pedidos) no IILEX
   - Busca o ID correspondente ao nome do pedido
   - Insere o pedido no IILEX
   - Vincula o pedido ao processo criado

### 6.3. Formato dos Dados de Pedidos

Os pedidos devem estar no formato:

```json
{
  "PARTESPROCESSUAIS": {
    "PEDIDOS": "Pedido 1|Pedido 2|Pedido 3",
    "VALORES": "R$ 1.000,00|R$ 2.000,00|R$ 3.000,00"
  }
}
```

### 6.4. Status Atual

**⚠️ IMPORTANTE:** Esta funcionalidade está **DESABILITADA** por padrão:

- A chamada está comentada na linha 206 do `AcmeService`
- Pode ser desabilitada pela variável de ambiente `USE_PEDIDOS_MODULE = true`

## 7. Diagrama de Fluxo

```
┌─────────────────────────────────────────────────────────────┐
│                    ENTRADA: idDocumento                      │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│          1. Obtenção e Parsing do Documento                  │
│          - Busca no banco de dados                           │
│          - Parse JSON (PROCESSOJUDICIAL, PARTESPROCESSUAIS)  │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│          2. Validação Inicial                                │
│          - Campos obrigatórios                                │
│          - Formato NPU                                        │
│          - Verificação de tipo especial                       │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│          3. Verificação de Existência no IILEX                │
│          - Lock global (evita duplicação)                     │
│          - Consulta no IILEX                                  │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│          4. Cadastro das Partes                               │
│          - Autor (Módulo 15)                                 │
│          - Réu (Módulo 15)                                    │
│          - Advogado (Módulo 15)                               │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│          5. Atualização dos Dados                            │
│          - IDs das partes                                     │
│          - Réu principal                                      │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│          6. Conversão para IDs IILEX                         │
│          - Justiça, Classe, Fase, etc.                       │
│          - Utiliza cache                                      │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│          7. Preparação dos Parâmetros                        │
│          ⭐ APLICA CONFIGURAÇÕES TRABALHISTAS                │
│          - Escritório: DE BELLIS (41)                        │
│          - Responsáveis: 19 (interno), 75 (externo)          │
│          - Fase: Inicial (12)                                │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│          8. Inserção no IILEX (Módulo 1 - Judicial)          │
│          - Cria o processo                                   │
│          - Retorna ID do processo                            │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│          9. Operações Pós-Inserção                           │
│          - Histórico + Upload PDF                            │
│          - Vinculação de partes                              │
│          ⭐ AGENDA TRABALHISTA (tipo 38, 1 dia)              │
│          - Envio para Manager (produção)                      │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│          10. Processamento de Pedidos                        │
│          ⚠️ DESABILITADO (comentado)                         │
│          - Extrai pedidos de PARTESPROCESSUAIS               │
│          - Insere no Módulo 62 (Pedidos)                     │
│          - Vincula ao processo                               │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    CONCLUSÃO                                │
│          - Status: CONCLUIDO                                 │
│          - Lock liberado                                     │
└─────────────────────────────────────────────────────────────┘
```

## 8. Status do Processamento

Durante o fluxo, o status do documento é atualizado no banco de dados:

1. **PENDENTE**: Início do processamento
2. **VALIDADO**: Após validação inicial
3. **CADASTRO_PARTES**: Durante cadastro das partes
4. **PROCESSANDO_ILLEX**: Durante conversão e preparação
5. **CONCLUIDO**: Após inserção bem-sucedida no IILEX
6. **ERRO**: Em caso de falha

## 9. Tratamento de Erros

### 9.1. Erros Comuns

- **Processo já existe no IILEX**: Retorna `BadRequestException` e atualiza status
- **Campos obrigatórios ausentes**: Validação falha antes do processamento
- **NPU inválido**: Atualiza status para "Erro Número Processo"
- **Falha na inserção no IILEX**: Status atualizado para `ERRO`

### 9.2. Lock Global

O sistema utiliza um **lock global** baseado em cache para evitar processamento simultâneo do mesmo processo:

- Lock adquirido antes da verificação de existência
- Timeout de 30 segundos
- Liberado automaticamente ao final (sucesso ou erro)

## 10. Variáveis de Ambiente e Configurações

### 10.1. Configurações Relevantes

- `USE_PEDIDOS_MODULE`: Desabilita processamento de pedidos se `true`
- `system.citacao`: Habilita/desabilita módulo de citação
- `NODE_ENV`: Define ambiente (production/development)

### 10.2. IDs Fixos para Trabalhistas

| Tipo | ID | Descrição |
|------|----|-----------| 
| Escritório | `41` | DE BELLIS |
| Responsável Interno | `19` | - |
| Responsável Externo | `75` | - |
| Fase | `12` | Inicial |
| Tipo Agenda | `38` | Trabalhista |
| Módulo Pedidos | `62` | Pedidos |

## 11. Conclusão

O fluxo de processamento de processos trabalhistas segue a mesma estrutura geral dos demais processos, mas com **configurações específicas** aplicadas em pontos estratégicos:

1. **Adaptação de Dados**: Escritório, responsáveis e fase específicos
2. **Agenda**: Apenas uma agenda (tipo 38) com prazo de 1 dia
3. **Pedidos**: Funcionalidade implementada mas desabilitada por padrão

A principal diferença está na **configuração automática** aplicada durante a adaptação dos dados, garantindo que processos trabalhistas sejam direcionados corretamente para o escritório DE BELLIS e tenham os responsáveis adequados atribuídos.

---

**Última atualização:** Dezembro 2024  
**Versão do Documento:** 1.0
