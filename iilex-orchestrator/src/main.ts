import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { LogLevel, Logger } from '@nestjs/common';

async function bootstrap() {
  // Configure log levels based on environment variable
  const logLevel = process.env.LOG_LEVEL || 'log';
  const logLevels = getLogLevels(logLevel);

  const app = await NestFactory.create(AppModule, {
    logger: logLevels,
  });
  
  const port = process.env.PORT || 3000;
  await app.listen(port);
  
  const logger = new Logger('Bootstrap');
  logger.log(`Acme Orchestrator rodando na porta ${port}`);
  logger.log(`Log level configurado: ${logLevel}`);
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

bootstrap(); 