import { BadRequestException, Injectable } from '@nestjs/common';
import { CadastrarPessoaUseCase } from '../../application/cadastro/use-cases/cadastrar-pessoa.use-case';
import { CadastrarAdvogadoUseCase } from '../../application/cadastro/use-cases/cadastrar-advogado.use-case';
import { DatabaseLoggerService } from '../../infrastructure/logging/databaseLogger.service';
import { CadastrarPessoaProcessoInput } from '../../application/cadastro/dtos/cadastrar-pessoa.input';
import { CadastrarAdvogadoProcessoInput } from '../../application/cadastro/dtos/cadastrar-advogado.input';
import {
  InvalidInputError,
  InvalidParteTypeError,
  InvalidProcessDataError,
  LawyerRegistrationFailedError,
  MissingUFError,
  NoDefendantRegisteredError,
  NoValidLawyersError,
  RegisterDefendantFailedError,
} from '../../application/cadastro/errors';

@Injectable()
export class CadastroService {
  constructor(
    private readonly cadastrarPessoaUseCase: CadastrarPessoaUseCase,
    private readonly cadastrarAdvogadoUseCase: CadastrarAdvogadoUseCase,
    private readonly logger: DatabaseLoggerService,
  ) {
    this.logger.setContext('CadastroService');
  }

  async cadastrarPessoa(
    processo: CadastrarPessoaProcessoInput,
    tipoParte: string,
  ) {
    try {
      return await this.cadastrarPessoaUseCase.execute(processo, tipoParte);
    } catch (error) {
      if (
        error instanceof InvalidInputError ||
        error instanceof InvalidParteTypeError ||
        error instanceof NoDefendantRegisteredError ||
        error instanceof RegisterDefendantFailedError
      ) {
        throw new BadRequestException(error.message);
      }
      this.logger.error(
        'Erro ao cadastrar pessoa',
        error instanceof Error ? error.stack : '',
        'CadastroService',
        [
          {
            operation: 'cadastrarPessoa_error',
            tipoParte,
            npu: processo?.N_PROCESSO,
            error: error instanceof Error ? error.message : String(error),
          },
        ],
      );
      throw new Error(
        `Falha ao processar cadastro: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async cadastrarAdvogado(
    tipoProcesso: string,
    processo: CadastrarAdvogadoProcessoInput,
    UF: string,
    escritorio: string | undefined,
  ): Promise<string[]> {
    try {
      return await this.cadastrarAdvogadoUseCase.execute(
        tipoProcesso,
        processo,
        UF,
        escritorio,
      );
    } catch (error) {
      if (
        error instanceof InvalidProcessDataError ||
        error instanceof MissingUFError ||
        error instanceof NoValidLawyersError ||
        error instanceof LawyerRegistrationFailedError
      ) {
        throw new BadRequestException(error.message);
      }
      this.logger.error(
        'Erro ao cadastrar advogado',
        error instanceof Error ? error.stack : '',
        'CadastroService',
        [
          {
            operation: 'cadastrarAdvogado_error',
            npu: processo?.N_PROCESSO,
            error: error instanceof Error ? error.message : String(error),
          },
        ],
      );
      throw new Error(
        `Falha ao processar cadastro de advogado: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}
