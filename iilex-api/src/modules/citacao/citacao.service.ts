import { Injectable } from '@nestjs/common';
import {
  BadRequestException,
  InternalServerErrorException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ProcessarCitacaoUseCase } from '../../application/citacao/use-cases/processar-citacao.use-case';
import type { ProcessarCitacaoInput } from '../../application/citacao/dtos/processar-citacao.input';
import {
  MissingNpuError,
  TribunalNotSupportedError,
  IilexQueryFailedError,
} from '../../application/citacao/errors';

/**
 * Facade NestJS: delega para ProcessarCitacaoUseCase e mapeia erros de domínio para HTTP.
 * Não contém regra de negócio.
 */
@Injectable()
export class CitacaoService {
  constructor(
    private readonly processarCitacaoUseCase: ProcessarCitacaoUseCase,
  ) {}

  async getCitacao(idManager: string, document: any) {
    const input: ProcessarCitacaoInput = {
      idManager,
      document: {
        N_PROCESSO: document.N_PROCESSO,
        DATA_CITACAO: document.DATA_CITACAO,
        DATA_AJUIZAMENTO: document.DATA_AJUIZAMENTO,
        FORMA_RECEBIMENTO: document.FORMA_RECEBIMENTO,
        CLASSE_PROCESSO: document.CLASSE_PROCESSO,
        TIPORITOACAO: document.TIPORITOACAO,
        PATH: document.PATH,
        idDocumento: document.idDocumento,
        ID_DOCUMENTO: document.ID_DOCUMENTO,
      },
    };
    try {
      return await this.processarCitacaoUseCase.execute(input);
    } catch (error) {
      if (error instanceof MissingNpuError) {
        throw new BadRequestException(error.message);
      }
      if (error instanceof TribunalNotSupportedError) {
        throw new UnprocessableEntityException(error.message);
      }
      if (error instanceof IilexQueryFailedError) {
        throw new InternalServerErrorException(
          `Erro ao processar citação para processo ${document?.N_PROCESSO ?? '?'}: ${error.message}`,
        );
      }
      const message = error instanceof Error ? error.message : String(error);
      throw new InternalServerErrorException(
        `Erro ao processar citação para processo ${document?.N_PROCESSO ?? '?'}: ${message}`,
      );
    }
  }
}
