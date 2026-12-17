import { CadastroBaseUseCase } from './cadastro-base.use-case';
import { ICadastroIilexGateway } from '../ports/cadastro-iilex.gateway';
import { TipoPessoa } from '../../../domain/enums/tipo-pessoa.enum';
import { CadastroLoggerPort } from '../ports/cadastro-logger';
import {
  TipoPessoaInfo,
  AdvogadoInfo,
} from '../../../domain/entities/cadastro';
import { parsePartes } from '../../../domain/shared/partes-parser';
import { formatOab } from '../../../domain/shared/oab-formatter';
import { CadastrarAdvogadoProcessoInput } from '../dtos/cadastrar-advogado.input';
import {
  InvalidProcessDataError,
  LawyerRegistrationFailedError,
  MissingUFError,
  NoValidLawyersError,
} from '../errors';

export class CadastrarAdvogadoUseCase extends CadastroBaseUseCase {
  constructor(
    cadastroGateway: ICadastroIilexGateway,
    logger: CadastroLoggerPort,
  ) {
    super(cadastroGateway, logger);
  }

  async execute(
    tipoProcesso: string,
    processo: CadastrarAdvogadoProcessoInput,
    UF: string,
    escritorio: string | undefined,
  ): Promise<string[]> {
    if (!processo || !processo.ADVOGADO_PARTE_ADVERSA || !processo.NUMERO_OAB) {
      throw new InvalidProcessDataError('ADVOGADO_PARTE_ADVERSA/NUMERO_OAB');
    }

    if (!UF || UF.trim().length === 0) {
      throw new MissingUFError();
    }

    const advogados = parsePartes(processo.ADVOGADO_PARTE_ADVERSA);
    const numerosOAB = parsePartes(processo.NUMERO_OAB);
    const escritorios = parsePartes(escritorio ?? '');

    const entradas = advogados.map((nome, i) => ({
      index: i,
      nome,
      oab: numerosOAB[i] ?? '',
    }));
    const entradasValidas = entradas.filter(
      (e) => e.nome.trim() !== '' && e.oab.trim() !== '',
    );

    if (entradasValidas.length === 0) {
      throw new NoValidLawyersError();
    }

    const contexto = this.constructor.name;
    const npu = processo?.N_PROCESSO;
    this.logger?.debug?.('Iniciando cadastro de advogados', contexto, [
      {
        operation: 'cadastrarAdvogado_start',
        npu,
        total: entradasValidas.length,
      },
    ]);

    // processarCadastro chama gateway externo (IIlex). Em caso de rate limit, trocar por for...of sequencial.
    const resultados = await Promise.allSettled(
      entradasValidas.map(async (entrada) => {
        const escritorioOfensor = escritorios[entrada.index] ?? '';
        const tipoPessoaInfo: TipoPessoaInfo = {
          tipoPessoa: TipoPessoa.ADVOGADO,
          tipoDocumento: '',
          tipoParte: 'advogado',
          tipoProcesso: tipoProcesso,
        };

        const resultado = await this.processarCadastro(
          tipoPessoaInfo,
          entrada.nome,
          '',
          formatOab(UF, entrada.oab),
          escritorioOfensor,
        );
        return {
          id: resultado.id,
          pessoa: resultado.pessoa,
        };
      }),
    );

    const idsAdvogados: AdvogadoInfo[] = [];
    resultados.forEach((resultado, i) => {
      if (resultado.status === 'fulfilled' && resultado.value?.id) {
        idsAdvogados.push(resultado.value);
      } else {
        const entrada = entradasValidas[i];
        const motivo =
          resultado.status === 'rejected'
            ? resultado.reason instanceof Error
              ? resultado.reason.message
              : String(resultado.reason)
            : 'sem id';
        this.logger?.error?.(
          'Falha ao cadastrar advogado',
          resultado.status === 'rejected' && resultado.reason instanceof Error
            ? resultado.reason.stack
            : undefined,
          contexto,
          [
            {
              operation: 'cadastrarAdvogado_error',
              npu,
              nome: entrada.nome,
              oab: entrada.oab,
              motivo,
            },
          ],
        );
      }
    });

    this.logger?.log?.('Cadastro de advogados concluido', contexto, [
      {
        operation: 'cadastrarAdvogado_complete',
        npu,
        totalCadastrados: idsAdvogados.length,
      },
    ]);

    if (idsAdvogados.length === 0) {
      this.logger?.error?.(
        'Nenhum advogado cadastrado com sucesso',
        undefined,
        contexto,
        [
          {
            operation: 'cadastrarAdvogado_fatalError',
            npu,
          },
        ],
      );
      throw new LawyerRegistrationFailedError(
        'Nenhum advogado foi cadastrado com sucesso',
        undefined,
      );
    }

    const advogadoExistente = idsAdvogados.find(
      ({ pessoa }) => pessoa !== null,
    );
    return advogadoExistente ? [advogadoExistente.id] : [idsAdvogados[0].id];
  }
}
