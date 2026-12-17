import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { DatabaseLoggerService } from './infrastructure/logging/databaseLogger.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly logger: DatabaseLoggerService,
  ) {
    this.logger.setContext('AppController');
  }

  @Get()
  getRoot() {
    this.logger.debug('Rota raiz / chamada', 'AppController', [
      { operation: 'getRoot' },
    ]);
    return {
      status: 'ok',
      message: 'API Acme está funcionando',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('ping')
  ping() {
    this.logger.debug('Rota /ping chamada', 'AppController', [
      { operation: 'ping' },
    ]);
    return { pong: true };
  }
}
