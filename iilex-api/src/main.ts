import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './infrastructure/filters/http-exception.filter';
import { DatabaseLoggerService } from './infrastructure/logging/databaseLogger.service';
import { CorrelationIdInterceptor } from './infrastructure/logging/correlation-id.interceptor';
import { LogLevel } from '@nestjs/common';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';

// Determinar qual arquivo .env carregar baseado no ambiente
const nodeEnv = process.env.NODE_ENV || 'development';
const envPath =
  nodeEnv === 'development'
    ? path.resolve(process.cwd(), '.env.local')
    : path.resolve(process.cwd(), '.env');

// Carregar arquivo .env apropriado (se existir)
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
} else {
  // Fallback: tentar carregar .env padrão se o arquivo específico não existir
  const fallbackPath = path.resolve(process.cwd(), '.env');
  if (fs.existsSync(fallbackPath)) {
    dotenv.config({ path: fallbackPath });
  } else {
    // Se nenhum arquivo existir, usar dotenv padrão (pode carregar variáveis do sistema)
    dotenv.config();
  }
}

async function bootstrap() {
  const useDbLogger = process.env.LOG_TO_DB === 'true';
  const logLevel = process.env.LOG_LEVEL || 'log';
  const logLevels = getLogLevels(logLevel);
  const PORT = process.env.PORT || 3000;

  const app = await NestFactory.create(AppModule, {
    logger: logLevels,
  });

  // Get logger instance for HttpExceptionFilter and app logging
  const databaseLogger = app.get(DatabaseLoggerService);
  const correlationIdInterceptor = app.get(CorrelationIdInterceptor);

  if (useDbLogger) {
    app.useLogger(databaseLogger);
  }

  app.enableCors();
  app.useGlobalFilters(new HttpExceptionFilter(databaseLogger));
  app.useGlobalInterceptors(correlationIdInterceptor);

  // Aumentar o limite de payload para respostas grandes
  app.use((req, res, next) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    next();
  });

  await app.listen(PORT);

  // Sempre mostrar mensagem de inicialização no console, independente do LOG_LEVEL
  console.log(`✅ API Acme está rodando em http://localhost:${PORT}`);
  console.log(`Log level configurado: ${logLevel}`);
  console.log(
    `Database logging: ${useDbLogger ? 'habilitado' : 'desabilitado'}`,
  );
}

/**
 * Returns the appropriate log levels based on the configured level
 * @param level - The configured log level (debug, log, warn, error, verbose)
 * @returns Array of log levels to enable
 */
function getLogLevels(level: string): LogLevel[] {
  const allLevels: LogLevel[] = ['error', 'warn', 'log', 'debug', 'verbose'];

  switch (level.toLowerCase()) {
    case 'error':
      return ['error'];
    case 'warn':
      return ['error', 'warn'];
    case 'log':
      return ['error', 'warn', 'log'];
    case 'debug':
      return ['error', 'warn', 'log', 'debug'];
    case 'verbose':
      return allLevels;
    default:
      return ['error', 'warn', 'log'];
  }
}

bootstrap().catch((error) => {
  console.error('❌ Erro ao iniciar a aplicação:', error);
  process.exit(1);
});
