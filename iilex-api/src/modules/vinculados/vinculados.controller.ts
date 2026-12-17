import {
  Controller,
  Post,
  Body,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { VinculadosService } from './vinculados.service';
import { ConfigService } from '@nestjs/config';
import { DatabaseLoggerService } from '../../infrastructure/logging/databaseLogger.service';

interface VinculadoDto {
  processoOriginalId: string;
  novoProcessoId: string;
  document: Record<string, unknown>;
}

@Controller('processos-vinculados')
export class VinculadosController {
  constructor(
    private readonly vinculadosService: VinculadosService,
    private readonly configService: ConfigService,
    private readonly logger: DatabaseLoggerService,
  ) {
    this.logger.setContext('VinculadosController');
  }

  @Post()
  async processVinculado(@Body() vinculadoData: VinculadoDto) {
    try {
      const { processoOriginalId, novoProcessoId, document } = vinculadoData;

      if (!processoOriginalId) {
        this.logger.error(
          'Validação falhou: processoOriginalId é obrigatório',
          undefined,
          'VinculadosController',
          [
            {
              operation: 'processVinculado_validation_error',
              field: 'processoOriginalId',
            },
          ],
        );
        throw new HttpException(
          'processoOriginalId é obrigatório',
          HttpStatus.BAD_REQUEST,
        );
      }

      if (!novoProcessoId) {
        this.logger.error(
          'Validação falhou: novoProcessoId é obrigatório',
          undefined,
          'VinculadosController',
          [
            {
              operation: 'processVinculado_validation_error',
              field: 'novoProcessoId',
            },
          ],
        );
        throw new HttpException(
          'novoProcessoId é obrigatório',
          HttpStatus.BAD_REQUEST,
        );
      }

      if (!document) {
        this.logger.error(
          'Validação falhou: document é obrigatório',
          undefined,
          'VinculadosController',
          [
            {
              operation: 'processVinculado_validation_error',
              field: 'document',
            },
          ],
        );
        throw new HttpException(
          'document é obrigatório',
          HttpStatus.BAD_REQUEST,
        );
      }

      this.logger.log(
        'Processando processo vinculado',
        'VinculadosController',
        [
          {
            operation: 'processVinculado_start',
            processoOriginalId,
            novoProcessoId,
          },
        ],
      );

      const documentWithIds = {
        ...document,
        N_PROCESSO: novoProcessoId,
        PROCESSO_ORIGEM: processoOriginalId,
      } as {
        N_PROCESSO: string;
        PROCESSO_ORIGEM: string;
        [key: string]: unknown;
      };

      return await this.vinculadosService.getVinculado(
        processoOriginalId,
        documentWithIds,
      );
    } catch (error) {
      this.logger.error(
        'Erro ao processar processo vinculado',
        error instanceof Error ? error.stack : undefined,
        undefined,
        [
          {
            operation: 'processVinculado_error',
            errorMessage:
              error instanceof Error ? error.message : String(error),
            processoOriginalId: vinculadoData?.processoOriginalId,
            novoProcessoId: vinculadoData?.novoProcessoId,
            httpStatus:
              error instanceof HttpException ? error.getStatus() : undefined,
          },
        ],
      );

      if (error instanceof HttpException) {
        throw error;
      }

      const message = error instanceof Error ? error.message : String(error);
      throw new HttpException(
        `Erro ao processar processo vinculado: ${message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
