import {
  Controller,
  Post,
  Body,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { CitacaoService } from './citacao.service';
import { DatabaseLoggerService } from '../../infrastructure/logging/databaseLogger.service';

interface CitacaoDto {
  processoId: string;
  dataRecebimento: string;
  formaRecebimento: string;
  document: any;
  idManager: string;
}

@Controller('citacoes')
export class CitacaoController {
  constructor(
    private readonly citacaoService: CitacaoService,
    private readonly logger: DatabaseLoggerService,
  ) {
    this.logger.setContext('CitacaoController');
  }

  @Post()
  async processCitacao(@Body() citacaoData: CitacaoDto) {
    try {
      this.logger.log(
        'Início do processamento de citação',
        'CitacaoController',
        [
          {
            operation: 'processCitacao_start',
            processoId: citacaoData.processoId,
          },
        ],
      );
      this.logger.debug('Payload recebido', 'CitacaoController', [
        { operation: 'processCitacao_payload', payload: citacaoData },
      ]);

      const { processoId, document, idManager } = citacaoData;

      if (!processoId) {
        this.logger.error(
          'Validação falhou: processoId é obrigatório',
          undefined,
          'CitacaoController',
          [
            {
              operation: 'processCitacao_validation_error',
              field: 'processoId',
            },
          ],
        );
        throw new HttpException(
          'processoId é obrigatório',
          HttpStatus.BAD_REQUEST,
        );
      }

      if (!document) {
        this.logger.error(
          'Validação falhou: document é obrigatório',
          undefined,
          'CitacaoController',
          [{ operation: 'processCitacao_validation_error', field: 'document' }],
        );
        throw new HttpException(
          'document é obrigatório',
          HttpStatus.BAD_REQUEST,
        );
      }

      this.logger.log('Validações passaram com sucesso', 'CitacaoController', [
        {
          operation: 'processCitacao_validation_success',
          processoId,
          idManager,
        },
      ]);

      const resultado = await this.citacaoService.getCitacao(
        idManager,
        document,
      );

      this.logger.log(
        'Processamento de citação concluído',
        'CitacaoController',
        [{ operation: 'processCitacao_success', processoId, resultado }],
      );
      return resultado;
    } catch (error) {
      this.logger.error(
        'Erro no processamento de citação',
        error?.stack,
        'CitacaoController',
        [
          {
            operation: 'processCitacao_error',
            errorType: error?.constructor?.name,
            errorMessage: error?.message,
            processoId: citacaoData?.processoId,
            httpStatus:
              error instanceof HttpException ? error.getStatus() : undefined,
          },
        ],
      );

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        `Erro ao processar citação: ${error?.message ?? 'Erro desconhecido'}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    } finally {
      this.logger.log('Fim do processamento de citação', 'CitacaoController', [
        {
          operation: 'processCitacao_end',
          processoId: citacaoData?.processoId,
        },
      ]);
    }
  }
}
