# Regras de Classificação: Funcionário vs Terceiro

## 1. Introdução

Este documento descreve como o sistema classifica pessoas cadastradas no módulo de Cadastro (Módulo 15) do IILEX, especificamente a regra que determina se uma pessoa é classificada como **Funcionário** (Colaborador) ou **Terceiro** (Outros).

## 2. Campo de Classificação

A classificação é realizada através do campo `idtabaux1`, que no sistema IILEX representa a **"Forma de Recebimento"** e possui diversos valores possíveis. Os valores relevantes para esta classificação são:

| ID | Label | Descrição |
|----|-------|-----------|
| `'1'` | **Colaborador(a)** | Funcionário da empresa |
| `'2'` | **Outros** | Terceiro (pessoa externa) |
| `'4'` | **Parte** | Parte processual em processos trabalhistas |
| `'5'` | **Advogado ofensor** | Advogado da parte adversa |
| `'83'` | **Cliente** | Cliente em processos não trabalhistas |

## 3. Fluxo de Classificação

### 3.1. Ponto de Entrada

A classificação ocorre durante o cadastro de pessoas no método `processarCadastro` do `CadastroService`, que é chamado quando:

- Um **autor** é cadastrado (`cadastrarAutor`)
- Um **réu** é cadastrado (`cadastrarReu`)
- Um **advogado** é cadastrado (`cadastrarAdvogado`)

### 3.2. Etapas do Processo

#### Etapa 1: Identificação do Tipo de Processo

O sistema identifica o tipo de processo através do campo `JUSTIÇA` do documento judicial:

```typescript
tipoProcesso: processo.JUSTIÇA
```

**Valores possíveis:**
- `'3'` = Processo Trabalhista
- `'ESTADUAL'` = Justiça Estadual
- `'FEDERAL'` = Justiça Federal
- Outros valores conforme o tipo de justiça

#### Etapa 2: Criação da Pessoa

A `PessoaFactory` cria o objeto da pessoa com base no tipo (Física, Jurídica ou Advogado):

```33:33:grupo-acme-iilex-automacao/src/utils/interfaces/pessoa.interface.ts
    this.idtabaux1 = processo === '3' ? IdTabAux.TRABALHISTA : IdTabAux.OUTROS;
```

**Lógica aplicada:**
- Se `processo === '3'` (Trabalhista) → `idtabaux1 = '4'` (TRABALHISTA/Parte)
- Caso contrário → `idtabaux1 = '83'` (OUTROS/Cliente)

#### Etapa 3: Sobrescrita para Réus (Terceiros)

Após a criação da pessoa, o sistema verifica se a parte é um **réu**:

```444:446:grupo-acme-iilex-automacao/src/modules/cadastro/cadastro.service.ts
      if (tipoPessoaInfo.tipoParte === 'reu') {
        pessoaCriada.idtabaux1 = '2';
      }
```

**Regra de prioridade:**
- Se `tipoParte === 'reu'` → **SEMPRE** classifica como `'2'` (Outros/Terceiro)
- Esta regra **sobrescreve** qualquer classificação anterior

#### Etapa 4: Classificação de Advogados

Para advogados, a classificação é feita diretamente na classe `Advogado`:

```75:75:grupo-acme-iilex-automacao/src/utils/interfaces/pessoa.interface.ts
    this.idtabaux1 = IdTabAux.ADVOGADO;
```

- Advogados sempre recebem `idtabaux1 = '5'` (Advogado ofensor)

## 4. Regras de Classificação por Cenário

### 4.1. Matriz de Decisão

| Tipo de Processo | Tipo de Parte | `idtabaux1` | Label | Classificação |
|------------------|---------------|-------------|-------|---------------|
| Trabalhista (`'3'`) | Autor | `'4'` | Parte | Parte Trabalhista |
| Trabalhista (`'3'`) | Réu | `'2'` | Outros | **Terceiro** |
| Não Trabalhista | Autor | `'83'` | Cliente | Cliente |
| Não Trabalhista | Réu | `'2'` | Outros | **Terceiro** |
| Qualquer | Advogado | `'5'` | Advogado ofensor | Advogado |

### 4.2. Regras Detalhadas

#### Regra 1: Réus são sempre Terceiros

**Prioridade máxima:** Se a pessoa é **réu** no processo, ela é **sempre** classificada como terceiro (`'2'` - Outros), independentemente do tipo de processo.

**Exemplos:**
- Réu em processo trabalhista → `'2'` (Terceiro)
- Réu em processo cível → `'2'` (Terceiro)
- Réu em processo federal → `'2'` (Terceiro)

#### Regra 2: Autores em Processos Trabalhistas

Se a pessoa é **autor** e o processo é **trabalhista** (`JUSTIÇA === '3'`), ela é classificada como `'4'` (Parte).

**Exemplo:**
- Autor em processo trabalhista → `'4'` (Parte Trabalhista)

#### Regra 3: Autores em Processos Não Trabalhistas

Se a pessoa é **autor** e o processo **não é trabalhista**, ela é classificada como `'83'` (Cliente).

**Exemplos:**
- Autor em processo estadual → `'83'` (Cliente)
- Autor em processo federal → `'83'` (Cliente)

#### Regra 4: Advogados

Advogados são sempre classificados como `'5'` (Advogado ofensor), independentemente do tipo de processo ou parte.

## 5. Fluxograma de Decisão

```
┌─────────────────────────────────────┐
│   Início: Cadastro de Pessoa        │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   É Advogado?                        │
└──────────────┬──────────────────────┘
               │
        ┌──────┴──────┐
        │ SIM        │ NÃO
        ▼            ▼
   idtabaux1='5'  ┌──────────────────────┐
   (Advogado)     │ É Réu?                │
                  └──────┬───────────────┘
                         │
                  ┌──────┴──────┐
                  │ SIM         │ NÃO
                  ▼             ▼
            idtabaux1='2'  ┌──────────────────────┐
            (Terceiro)     │ Processo Trabalhista? │
                           │ (JUSTIÇA === '3')     │
                           └──────┬───────────────┘
                                  │
                           ┌──────┴──────┐
                           │ SIM         │ NÃO
                           ▼             ▼
                     idtabaux1='4'  idtabaux1='83'
                     (Parte)        (Cliente)
```

## 6. Implementação no Código

### 6.1. Constantes Definidas

```13:17:grupo-acme-iilex-automacao/src/utils/interfaces/pessoa.interface.ts
const IdTabAux = {
  TRABALHISTA: '4',
  OUTROS: '83',
  ADVOGADO: '5',
} as const;
```

### 6.2. Lógica na PessoaBase

```31:35:grupo-acme-iilex-automacao/src/utils/interfaces/pessoa.interface.ts
  constructor(nome: string, processo: string) {
    this.texto1 = nome.toUpperCase();
    this.idtabaux1 = processo === '3' ? IdTabAux.TRABALHISTA : IdTabAux.OUTROS;
    this.data2 = getTodayDate();
  }
```

### 6.3. Sobrescrita para Réus

```444:446:grupo-acme-iilex-automacao/src/modules/cadastro/cadastro.service.ts
      if (tipoPessoaInfo.tipoParte === 'reu') {
        pessoaCriada.idtabaux1 = '2';
      }
```

### 6.4. Classificação de Advogados

```75:75:grupo-acme-iilex-automacao/src/utils/interfaces/pessoa.interface.ts
    this.idtabaux1 = IdTabAux.ADVOGADO;
```

## 7. Exemplos Práticos

### Exemplo 1: Autor em Processo Trabalhista

**Entrada:**
- `JUSTIÇA = '3'` (Trabalhista)
- `tipoParte = 'autor'`
- `tipoPessoa = 'FISICA'`

**Processamento:**
1. `PessoaBase` verifica: `processo === '3'` → `true`
2. Define: `idtabaux1 = '4'` (TRABALHISTA)
3. Verifica se é réu: `tipoParte === 'reu'` → `false`
4. Mantém: `idtabaux1 = '4'`

**Resultado:** `idtabaux1 = '4'` (Parte Trabalhista)

### Exemplo 2: Réu em Processo Trabalhista

**Entrada:**
- `JUSTIÇA = '3'` (Trabalhista)
- `tipoParte = 'reu'`
- `tipoPessoa = 'JURIDICA'`

**Processamento:**
1. `PessoaBase` verifica: `processo === '3'` → `true`
2. Define: `idtabaux1 = '4'` (TRABALHISTA)
3. Verifica se é réu: `tipoParte === 'reu'` → `true`
4. **Sobrescreve:** `idtabaux1 = '2'` (OUTROS)

**Resultado:** `idtabaux1 = '2'` (Terceiro)

### Exemplo 3: Autor em Processo Estadual

**Entrada:**
- `JUSTIÇA = 'ESTADUAL'`
- `tipoParte = 'autor'`
- `tipoPessoa = 'FISICA'`

**Processamento:**
1. `PessoaBase` verifica: `processo === '3'` → `false`
2. Define: `idtabaux1 = '83'` (OUTROS/Cliente)
3. Verifica se é réu: `tipoParte === 'reu'` → `false`
4. Mantém: `idtabaux1 = '83'`

**Resultado:** `idtabaux1 = '83'` (Cliente)

### Exemplo 4: Réu em Processo Estadual

**Entrada:**
- `JUSTIÇA = 'ESTADUAL'`
- `tipoParte = 'reu'`
- `tipoPessoa = 'JURIDICA'`

**Processamento:**
1. `PessoaBase` verifica: `processo === '3'` → `false`
2. Define: `idtabaux1 = '83'` (OUTROS/Cliente)
3. Verifica se é réu: `tipoParte === 'reu'` → `true`
4. **Sobrescreve:** `idtabaux1 = '2'` (OUTROS)

**Resultado:** `idtabaux1 = '2'` (Terceiro)

### Exemplo 5: Advogado

**Entrada:**
- `tipoPessoa = 'ADVOGADO'`
- `oab = 'OAB/SP-123456'`

**Processamento:**
1. `Advogado` constructor é chamado
2. Define diretamente: `idtabaux1 = '5'` (ADVOGADO)

**Resultado:** `idtabaux1 = '5'` (Advogado ofensor)

## 8. Resumo das Regras

### Prioridade de Classificação (ordem de aplicação)

1. **Máxima Prioridade:** Se é **réu** → `'2'` (Terceiro)
2. **Segunda Prioridade:** Se é **advogado** → `'5'` (Advogado)
3. **Terceira Prioridade:** Se é **autor** em processo **trabalhista** → `'4'` (Parte)
4. **Padrão:** Se é **autor** em processo **não trabalhista** → `'83'` (Cliente)

### Regra de Negócio Principal

**"Réus são sempre terceiros, independentemente do tipo de processo. Autores em processos trabalhistas são classificados como Parte, enquanto autores em outros processos são classificados como Cliente."**

## 9. Observações Importantes

1. **Campo `idtabaux1`**: Este campo é usado tanto no módulo de Cadastro (pessoas) quanto no módulo Judicial (processos), mas com significados diferentes:
   - **No Cadastro (Módulo 15):** Classifica o tipo de pessoa (Funcionário/Terceiro/Cliente)
   - **No Judicial (Módulo 1):** Representa a forma de recebimento do documento

2. **Valor `'3'` para Trabalhista**: O sistema identifica processos trabalhistas quando `JUSTIÇA === '3'`, não pela string `'TRABALHISTA'`.

3. **Sobrescrita de Réus**: A regra que sobrescreve para `'2'` quando é réu tem prioridade absoluta, garantindo que todos os réus sejam classificados como terceiros.

4. **Valor `'1'` (Colaborador)**: Este valor existe no sistema IILEX mas não é utilizado atualmente pelo código. Se houver necessidade de diferenciar funcionários de partes trabalhistas, seria necessário ajustar a lógica.

## 10. Conclusão

A classificação de funcionário vs terceiro segue uma lógica clara e hierárquica:

- **Terceiros (Réus)**: Sempre classificados como `'2'` (Outros)
- **Partes Trabalhistas (Autores em processos trabalhistas)**: Classificadas como `'4'` (Parte)
- **Clientes (Autores em processos não trabalhistas)**: Classificados como `'83'` (Cliente)
- **Advogados**: Sempre classificados como `'5'` (Advogado ofensor)

Esta regra garante que a classificação seja consistente e previsível, priorizando sempre a identificação de terceiros (réus) sobre outras classificações.

---

**Última atualização:** Dezembro 2024  
**Versão do Documento:** 1.0
