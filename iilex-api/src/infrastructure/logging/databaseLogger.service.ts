import { Injectable, LoggerService, Optional, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DocumentLogEntity } from '../persistence/entities/document-log.entity';
import { LogSanitizerService } from './log-sanitizer.service';
import { CorrelationIdService } from './correlation-id.service';

@Injectable()
export class DatabaseLoggerService implements LoggerService {
  private context?: string;
  private logLevel: string;
  private enabledLevels: Set<string>;
  private sanitizer: LogSanitizerService;

  constructor(
    @InjectRepository(DocumentLogEntity)
    private readonly logRepository: Repository<DocumentLogEntity>,
    @Optional()
    @Inject(CorrelationIdService)
    private readonly correlationIdService?: CorrelationIdService,
  ) {
    // Read log level from environment and determine enabled levels
    const rawLogLevel = process.env.LOG_LEVEL;
    this.logLevel = rawLogLevel?.trim().toLowerCase() || 'log';
    this.enabledLevels = this.getEnabledLevels(this.logLevel);
    this.sanitizer = new LogSanitizerService();
  }

  setContext(context: string) {
    this.context = context;
  }

  /**
   * Determines which log levels should be enabled based on the configured level
   * @param level - The configured log level
   * @returns Set of enabled log level names
   */
  private getEnabledLevels(level: string): Set<string> {
    const levelHierarchy = {
      error: ['error'],
      warn: ['error', 'warn'],
      log: ['error', 'warn', 'log'],
      debug: ['error', 'warn', 'log', 'debug'],
      verbose: ['error', 'warn', 'log', 'debug', 'verbose'],
    };

    return new Set(levelHierarchy[level] || levelHierarchy.log);
  }

  /**
   * Checks if a log level is enabled
   * @param level - The log level to check
   * @returns true if the level is enabled
   */
  private isLevelEnabled(level: string): boolean {
    return this.enabledLevels.has(level.toLowerCase());
  }

  log(message: any, context?: string, ...optionalParams: any[]) {
    if (!this.isLevelEnabled('log')) return;

    // Se contexto não fornecido, tentar inferir da stack trace ou usar contexto padrão
    const finalContext =
      context ||
      this.inferContextFromStackTrace() ||
      this.context ||
      'Application';

    // Executar em background sem bloquear
    this.saveLog('INFO', message, finalContext, optionalParams).catch(() => {
      // Silently fail - logging errors should not crash the application
    });
  }

  error(
    message: any,
    trace?: string,
    context?: string,
    ...optionalParams: any[]
  ) {
    if (!this.isLevelEnabled('error')) return;

    // Tratamento especial para objetos de erro
    let errorMessage = message;
    let errorTrace = trace;

    if (message instanceof Error) {
      errorMessage = `${message.name}: ${message.message}`;
      errorTrace = message.stack || trace;
    } else if (typeof message === 'object' && message !== null) {
      try {
        errorMessage = JSON.stringify(this.simplifyObject(message));
      } catch {
        errorMessage = 'Erro complexo não serializável';
      }
    }

    // Se contexto não fornecido, tentar inferir da stack trace ou usar contexto padrão
    const finalContext =
      context ||
      this.inferContextFromStackTrace(errorTrace) ||
      this.context ||
      'Application';

    // Executar em background sem bloquear
    this.saveLog(
      'ERROR',
      errorMessage,
      finalContext,
      optionalParams,
      errorTrace,
    ).catch(() => {
      // Silently fail - logging errors should not crash the application
    });
  }

  warn(message: any, context?: string, ...optionalParams: any[]) {
    if (!this.isLevelEnabled('warn')) return;

    // Se contexto não fornecido, tentar inferir da stack trace ou usar contexto padrão
    const finalContext =
      context ||
      this.inferContextFromStackTrace() ||
      this.context ||
      'Application';

    // Executar em background sem bloquear
    this.saveLog('WARN', message, finalContext, optionalParams).catch(() => {
      // Silently fail - logging errors should not crash the application
    });
  }

  debug?(message: any, context?: string, ...optionalParams: any[]) {
    // Log de diagnóstico temporário - sempre executar
    console.log(
      '[DatabaseLoggerService] DEBUG chamado! Mensagem:',
      typeof message === 'string' ? message.substring(0, 100) : 'objeto',
    );
    console.log(
      '[DatabaseLoggerService] isLevelEnabled("debug"):',
      this.isLevelEnabled('debug'),
    );
    console.log(
      '[DatabaseLoggerService] enabledLevels:',
      Array.from(this.enabledLevels),
    );

    if (!this.isLevelEnabled('debug')) {
      // Log de diagnóstico temporário
      console.log(
        '[DatabaseLoggerService] DEBUG bloqueado - nível não habilitado. LOG_LEVEL atual:',
        this.logLevel,
      );
      return;
    }

    console.log(
      '[DatabaseLoggerService] DEBUG passou pela verificação, salvando no banco...',
    );

    // Se contexto não fornecido, tentar inferir da stack trace ou usar contexto padrão
    const finalContext =
      context ||
      this.inferContextFromStackTrace() ||
      this.context ||
      'Application';

    // Executar em background sem bloquear
    this.saveLog('DEBUG', message, finalContext, optionalParams).catch(
      (error) => {
        // Log de erro temporário para diagnóstico
        console.error(
          '[DatabaseLoggerService] Erro ao salvar log DEBUG:',
          error,
        );
      },
    );
  }

  verbose?(message: any, context?: string, ...optionalParams: any[]) {
    if (!this.isLevelEnabled('verbose')) return;

    // Se contexto não fornecido, tentar inferir da stack trace ou usar contexto padrão
    const finalContext =
      context ||
      this.inferContextFromStackTrace() ||
      this.context ||
      'Application';

    // Executar em background sem bloquear
    this.saveLog('VERBOSE', message, finalContext, optionalParams).catch(() => {
      // Silently fail - logging errors should not crash the application
    });
  }

  private async saveLog(
    level: string,
    message: any,
    context?: string,
    optionalParams?: any[],
    stackTrace?: string,
  ) {
    try {
      // Log de diagnóstico temporário para DEBUG
      if (level === 'DEBUG') {
        console.log(
          '[DatabaseLoggerService] saveLog chamado para DEBUG. Context:',
          context,
        );
      }

      const modulosIgnorados = [
        'RoutesResolver',
        'RouterExplorer',
        'NestApplication',
      ];
      if (context && modulosIgnorados.includes(context)) {
        if (level === 'DEBUG') {
          console.log(
            '[DatabaseLoggerService] DEBUG ignorado - módulo na lista de ignorados',
          );
        }
        return;
      }

      const logEntry = this.logRepository.create();
      logEntry.levelLog = level;

      if (level === 'DEBUG') {
        console.log(
          '[DatabaseLoggerService] Criando logEntry com level_log:',
          level,
        );
      }
      logEntry.modulo = context ?? 'Application';
      logEntry.operacao =
        this.getOperationFromOptionalParams(optionalParams) ?? level;

      // Sanitizar mensagem para conformidade LGPD
      let mensagemSegura: string;
      if (typeof message === 'string') {
        mensagemSegura = this.sanitizer.sanitize(message);
      } else if (message && typeof message === 'object') {
        try {
          // Sanitizar e simplificar objetos complexos
          const sanitizedMessage = this.sanitizer.sanitize(message);
          const simplifiedMessage = this.simplifyObject(sanitizedMessage);
          mensagemSegura = JSON.stringify(simplifiedMessage, null, 2);
          // Limitar o tamanho da mensagem para evitar problemas no banco
          if (mensagemSegura.length > 4000) {
            mensagemSegura =
              mensagemSegura.substring(0, 4000) + '... (truncado)';
          }
        } catch {
          mensagemSegura = 'Objeto complexo não serializável';
        }
      } else {
        mensagemSegura = String(message);
      }

      logEntry.mensagem = mensagemSegura;
      logEntry.stackTrace = stackTrace ?? null;

      // Sanitizar dados extras
      const extraData = this.extractExtraData(optionalParams);
      const sanitizedExtraData = this.sanitizer.sanitize(extraData);

      // Obter valores do contexto AsyncLocalStorage se não estiverem nos optionalParams
      const requestContext = this.correlationIdService?.getContext();
      const correlationIdFromContext = requestContext?.correlationId;
      const idDocumentoOrigemFromContext = requestContext?.idDocumentoOrigem;
      const npuFromContext = requestContext?.npu;

      logEntry.idDocumentoOrigem =
        sanitizedExtraData.idDocumentoOrigem ??
        idDocumentoOrigemFromContext ??
        null;
      logEntry.npu = sanitizedExtraData.npu ?? npuFromContext ?? null;
      logEntry.correlationId =
        sanitizedExtraData.correlationId ?? correlationIdFromContext ?? null;
      logEntry.idExterno = sanitizedExtraData.idExterno ?? null;
      logEntry.codigoErro = sanitizedExtraData.codigoErro ?? null;
      logEntry.detalhesErro = sanitizedExtraData.detalhesErro ?? null;

      if (level === 'DEBUG') {
        console.log(
          '[DatabaseLoggerService] Salvando logEntry no banco. level_log:',
          logEntry.levelLog,
          'modulo:',
          logEntry.modulo,
        );
        console.log(
          '[DatabaseLoggerService] logEntry completo:',
          JSON.stringify(logEntry, null, 2),
        );
        console.log(
          '[DatabaseLoggerService] Repository disponível?',
          !!this.logRepository,
        );
        console.log(
          '[DatabaseLoggerService] Repository manager disponível?',
          !!this.logRepository?.manager,
        );
      }

      // Verificar se o repositório está conectado
      if (!this.logRepository) {
        throw new Error('Repository não está disponível');
      }

      const savedLog = await this.logRepository.save(logEntry);

      if (level === 'DEBUG') {
        console.log('[DatabaseLoggerService] save() retornou:', savedLog);
        console.log('[DatabaseLoggerService] savedLog.id:', savedLog?.id);
        console.log(
          '[DatabaseLoggerService] savedLog completo:',
          JSON.stringify(savedLog, null, 2),
        );

        // Verificar se realmente foi salvo fazendo uma query
        if (savedLog?.id) {
          const verifyLog = await this.logRepository.findOne({
            where: { id: savedLog.id },
          });
          console.log(
            '[DatabaseLoggerService] Verificação: log encontrado no banco?',
            !!verifyLog,
          );
          if (verifyLog) {
            console.log(
              '[DatabaseLoggerService] Log verificado no banco com ID:',
              verifyLog.id,
            );
          } else {
            console.error(
              '[DatabaseLoggerService] ⚠️ ATENÇÃO: Log não foi encontrado após salvar!',
            );
          }
        }

        console.log(
          '[DatabaseLoggerService] Log DEBUG salvo com sucesso no banco! ID:',
          savedLog?.id,
        );
      }
    } catch (error) {
      // Log de erro detalhado para diagnóstico
      console.error(
        '[DatabaseLoggerService] ========== ERRO AO SALVAR LOG ==========',
      );
      console.error('[DatabaseLoggerService] Level:', level);
      console.error('[DatabaseLoggerService] Erro completo:', error);
      console.error('[DatabaseLoggerService] Erro message:', error?.message);
      console.error('[DatabaseLoggerService] Erro stack:', error?.stack);
      if (error?.driverError) {
        console.error(
          '[DatabaseLoggerService] Driver error:',
          error.driverError,
        );
      }
      if (error?.code) {
        console.error('[DatabaseLoggerService] Error code:', error.code);
      }
      console.error(
        '[DatabaseLoggerService] =======================================',
      );
      // Silently fail - logging errors should not crash the application
    }
  }

  /**
   * Tenta inferir o contexto (nome do serviço) da stack trace
   * Útil quando o contexto não é passado explicitamente
   */
  private inferContextFromStackTrace(stackTrace?: string): string | undefined {
    try {
      const stack = stackTrace || new Error().stack;
      if (!stack) return undefined;

      // Procurar por padrões como "at AcmeService.", "at IilexService.", etc.
      const servicePattern =
        /at\s+(\w+Service)\.|at\s+(\w+Controller)\.|at\s+(\w+Module)\./;
      const matches = stack.match(servicePattern);

      if (matches) {
        // Retornar o primeiro match encontrado (Service, Controller ou Module)
        return matches[1] || matches[2] || matches[3];
      }

      // Tentar encontrar nomes de classes conhecidas
      const knownServices = [
        'AcmeService',
        'IilexService',
        'CadastroService',
        'CitacaoService',
        'VinculadosService',
        'AgendaService',
        'DatabaseService',
        'AcmeController',
        'CitacaoController',
        'DatabaseController',
      ];

      for (const service of knownServices) {
        if (stack.includes(`${service}.`)) {
          return service;
        }
      }
    } catch {
      // Se falhar, retornar undefined e usar contexto padrão
    }

    return undefined;
  }

  private simplifyObject(obj: any, depth: number = 0): any {
    if (depth > 3) {
      return '[Object - profundidade máxima atingida]';
    }

    if (obj === null || obj === undefined) {
      return obj;
    }

    if (
      typeof obj === 'string' ||
      typeof obj === 'number' ||
      typeof obj === 'boolean'
    ) {
      return obj;
    }

    // Tratamento especial para objetos de erro
    if (obj instanceof Error) {
      return {
        name: obj.name,
        message: obj.message,
        stack: obj.stack?.split('\n').slice(0, 3).join('\n'), // Apenas as 3 primeiras linhas do stack
        code: (obj as any).code || null,
      };
    }

    if (Array.isArray(obj)) {
      return obj
        .slice(0, 10)
        .map((item) => this.simplifyObject(item, depth + 1));
    }

    if (typeof obj === 'object') {
      const simplified: any = {};
      const keys = Object.keys(obj).slice(0, 20); // Limitar a 20 propriedades

      for (const key of keys) {
        try {
          const value = obj[key];
          if (typeof value === 'function') {
            simplified[key] = '[Function]';
          } else if (value instanceof Date) {
            simplified[key] = value.toISOString();
          } else if (value instanceof Error) {
            simplified[key] = {
              name: value.name,
              message: value.message,
              code: (value as any).code || null,
            };
          } else if (typeof value === 'object' && value !== null) {
            simplified[key] = this.simplifyObject(value, depth + 1);
          } else {
            simplified[key] = value;
          }
        } catch {
          simplified[key] = '[Erro ao serializar]';
        }
      }
      return simplified;
    }

    return String(obj);
  }

  private getOperationFromOptionalParams(
    optionalParams?: any[],
  ): string | undefined {
    if (
      optionalParams &&
      optionalParams.length > 0 &&
      typeof optionalParams[0] === 'object' &&
      optionalParams[0]?.operation
    ) {
      return optionalParams[0].operation;
    }

    return undefined;
  }

  private extractExtraData(optionalParams?: any[]): Partial<DocumentLogEntity> {
    const data: Partial<DocumentLogEntity> = {};

    if (!optionalParams || optionalParams.length === 0) {
      return data;
    }

    try {
      // Tentar extrair dados do primeiro parâmetro
      const firstParam = optionalParams[0];

      if (typeof firstParam === 'object' && firstParam !== null) {
        // Se for um array, pegar o primeiro elemento
        const targetObj = Array.isArray(firstParam)
          ? firstParam[0]
          : firstParam;

        if (targetObj && typeof targetObj === 'object') {
          if (targetObj.idDocumentoOrigem)
            data.idDocumentoOrigem = targetObj.idDocumentoOrigem;
          if (targetObj.npu) data.npu = targetObj.npu;
          if (targetObj.correlationId)
            data.correlationId = targetObj.correlationId;
          if (targetObj.idExterno) data.idExterno = targetObj.idExterno;
          if (targetObj.codigoErro) data.codigoErro = targetObj.codigoErro;
          if (targetObj.detalhesErro)
            data.detalhesErro = targetObj.detalhesErro;
        }
      }
    } catch {
      // Se houver erro na extração, continuar sem os dados extras
      // Silently fail to avoid cascading errors
    }

    return data;
  }
}
