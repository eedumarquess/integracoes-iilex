# Melhorias Identificadas nos Logs

## ✅ O que está funcionando bem

1. **Correlation IDs**: Funcionando perfeitamente
   - Exemplos: `bdc5f4ca-f341-4f02-85de-8a7d4b061184`, `77fbe178-26f2-47a4-818a-c69259ff2e24`
   - Permite rastrear requisições completas

2. **NPU sendo rastreado**: Funcionando
   - Exemplo: `0000005-55.2025.8.05.0001`
   - Aparece na maioria dos logs relevantes

3. **Níveis de log**: Estrutura correta (DEBUG, INFO, ERROR)

## 🔴 Problemas Identificados

### 1. Módulo sempre "HttpExceptionFilter"

**Problema**: Todos os logs mostram `MODULO=HttpExceptionFilter` ao invés do serviço real (AcmeService, IilexService, etc.)

**Causa**: Quando usamos `app.useLogger(databaseLogger)`, o NestJS usa o logger globalmente e o contexto fica como o último `setContext()` chamado, que é no `HttpExceptionFilter`.

**Solução**: Garantir que cada serviço passe o contexto explicitamente nos logs:

```typescript
// ❌ Atual (contexto não passado)
this.logger.log('Mensagem', undefined, [{ operation: 'test' }]);

// ✅ Correto (contexto explícito)
this.logger.log('Mensagem', 'AcmeService', [{ operation: 'test' }]);
```

### 2. Logs DEBUG Repetitivos

**Problema**: "Comparando réu com palavras-chave" aparece 7+ vezes seguidas (linhas 14-22, 46-52)

**Impacto**: 
- Aumenta volume de logs desnecessariamente
- Dificulta análise
- Pode impactar performance

**Solução**: 
- Agrupar logs repetitivos em loops
- Usar `verbose()` ao invés de `debug()` para detalhes muito granulares
- Logar apenas início/fim do loop, não cada iteração

```typescript
// ❌ Atual
for (const reu of reus) {
  this.logger.debug('Comparando réu com palavras-chave', undefined, [...]);
}

// ✅ Melhor
this.logger.debug('Iniciando comparação de réus', undefined, [{ totalReus: reus.length }]);
for (const reu of reus) {
  // processar sem logar cada iteração
}
this.logger.debug('Comparação de réus concluída', undefined, [{ totalProcessados: reus.length }]);
```

### 3. Logs sem NPU quando deveriam ter

**Problema**: Alguns logs importantes não têm NPU (linhas 7-8, 30-32, 41, etc.)

**Exemplo**: 
- Linha 7: "Consultando módulos e submódulos" - sem NPU
- Linha 30: "Consultando módulos e submódulos" - sem NPU

**Solução**: Garantir que logs de operações relacionadas a processos sempre incluam NPU:

```typescript
// ✅ Sempre incluir NPU quando disponível
this.logger.debug('Consultando módulos e submódulos', 'IilexService', [{
  operation: 'queryModulesAndSubmodules',
  npu, // ⚠️ Sempre incluir quando disponível
  module,
  url
}]);
```

### 4. Muitos logs DEBUG em produção

**Problema**: Muitos logs de nível DEBUG que deveriam ser VERBOSE ou removidos em produção

**Exemplos**:
- "Consultando módulos e submódulos" (aparece 6+ vezes)
- "Campo UF: Bahia -> 5" (detalhes muito granulares)
- "Parâmetros gerados para agenda"

**Solução**: 
- Revisar níveis: operações importantes → `log()`, detalhes → `debug()`, muito detalhado → `verbose()`
- Em produção, usar `LOG_LEVEL=log` para filtrar DEBUG automaticamente

## 📊 Estatísticas dos Logs Analisados

- **Total de logs**: 111
- **Com Correlation ID**: ~95% ✅
- **Com NPU**: ~70% ⚠️ (deveria ser ~90%+)
- **Módulo correto**: 0% 🔴 (todos HttpExceptionFilter)
- **Logs DEBUG repetitivos**: ~15% ⚠️

## 🎯 Prioridades de Melhoria

### Prioridade ALTA 🔴
1. **Corrigir contexto do módulo** - Passar contexto explícito em todos os logs
2. **Garantir NPU em logs relevantes** - Adicionar NPU quando disponível

### Prioridade MÉDIA 🟡
3. **Reduzir logs repetitivos** - Agrupar logs em loops
4. **Ajustar níveis de log** - Mover detalhes granulares para `verbose()`

### Prioridade BAIXA 🟢
5. **Adicionar duration** - Para operações longas
6. **Melhorar mensagens** - Tornar mais descritivas

## 💡 Recomendações Imediatas

1. **Revisar todos os serviços** e garantir que passem contexto explicitamente:
   ```typescript
   this.logger.log('Mensagem', 'NomeDoServico', [{ ... }]);
   ```

2. **Adicionar helper** para garantir NPU sempre que disponível:
   ```typescript
   private logWithContext(level: 'log' | 'debug' | 'warn' | 'error', 
                          message: string, 
                          context: any, 
                          npu?: string) {
     this.logger[level](message, 'AcmeService', [{
       ...context,
       npu: npu || context.npu || null
     }]);
   }
   ```

3. **Configurar LOG_LEVEL=log em produção** para filtrar DEBUG automaticamente

4. **Criar dashboard** para visualizar logs por:
   - Correlation ID
   - NPU
   - Módulo/Serviço
   - Operação
   - Nível de log

