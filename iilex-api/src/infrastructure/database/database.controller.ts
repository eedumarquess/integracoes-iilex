import { Controller, Get } from '@nestjs/common';
import { GetInfoCapturedDocumentsLimitedUseCase } from '../../application/document/use-cases/get-info-captured-documents-limited.use-case';
import { GetInfoCapturedDocumentsUseCase } from '../../application/document/use-cases/get-info-captured-documents.use-case';
import { DatabaseLoggerService } from '../logging/databaseLogger.service';

@Controller('database')
export class DatabaseController {
  constructor(
    private readonly getInfoCapturedDocuments: GetInfoCapturedDocumentsUseCase,
    private readonly getInfoCapturedDocumentsLimited: GetInfoCapturedDocumentsLimitedUseCase,
    private readonly logger: DatabaseLoggerService,
  ) {
    this.logger.setContext('DatabaseController');
  }

  @Get('test')
  async teste() {
    this.logger.debug('Rota /database/test chamada', undefined, [
      { operation: 'teste' },
    ]);
    return this.getInfoCapturedDocuments.execute();
  }

  @Get('health')
  health() {
    this.logger.debug('Rota /database/health chamada', undefined, [
      { operation: 'health' },
    ]);
    return { status: 'ok', timestamp: new Date().toISOString() };
  }

  @Get('test-limited')
  async testeLimited() {
    this.logger.debug('Rota /database/test-limited chamada', undefined, [
      { operation: 'testeLimited' },
    ]);
    return this.getInfoCapturedDocumentsLimited.execute();
  }
}
