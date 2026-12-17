import { Controller, Post, Query } from '@nestjs/common';
import { AcmeService } from './acme.service';
import { GetInfoCapturedDocumentsUseCase } from '../../application/document/use-cases/get-info-captured-documents.use-case';
import { DatabaseLoggerService } from '../../infrastructure/logging/databaseLogger.service';

@Controller('acme')
export class AcmeController {
  constructor(
    private readonly acmeService: AcmeService,
    private readonly getInfoCapturedDocuments: GetInfoCapturedDocumentsUseCase,
    private readonly logger: DatabaseLoggerService,
  ) {
    this.logger.setContext('AcmeController');
  }

  // @Cron('0 */30 * * * *')
  @Post('sender')
  async runAutomaticSenderInitial() {
    this.logger.log(
      'Iniciando envio automático de documentos',
      'AcmeController',
      [{ operation: 'runAutomaticSenderInitial_start' }],
    );
    const allDocuments = await this.getInfoCapturedDocuments.execute();

    for (const document of allDocuments) {
      try {
        await this.acmeService.sendDocumentToIilex(
          document.idDocumento.toString(),
        );
      } catch (error) {
        this.logger.error(
          `Erro ao enviar documento`,
          error.stack,
          'AcmeController',
          [
            {
              operation: 'runAutomaticSenderInitial_error',
              idDocumento: document.idDocumento,
              error: error.message,
            },
          ],
        );
      }
    }

    this.logger.log('Envio principal automático concluído', 'AcmeController', [
      { operation: 'runAutomaticSenderInitial_complete' },
    ]);
  }

  @Post('test')
  async testeCadastroDocs(@Query('idDocumento') idDocumento: string) {
    try {
      return this.acmeService.sendDocumentToIilex(idDocumento);
    } catch (error) {
      this.logger.error(
        'Erro ao testar cadastro de documento',
        error.stack,
        'AcmeController',
        [
          {
            operation: 'testeCadastroDocs_error',
            idDocumento,
            error: error.message,
          },
        ],
      );
      throw error;
    }
  }
}
