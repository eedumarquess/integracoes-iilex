import { CadastroBaseUseCase } from './cadastro-base.use-case';
import { ICadastroIilexGateway } from '../ports/cadastro-iilex.gateway';
import { IEnvironmentPort } from '../ports/environment.port';
import { CadastrarPessoaProcessoInput } from '../dtos/cadastrar-pessoa.input';
import { removerPontuacaoNumerica } from '../../../domain/shared/document-normalizer';
import { extractName } from '../../../domain/shared/name-extractor';
import { parsePartes } from '../../../domain/shared/partes-parser';
import {
  InvalidParteTypeError,
  NoDefendantRegisteredError,
  RegisterDefendantFailedError,
} from '../errors';
import { CadastroLoggerPort } from '../ports/cadastro-logger';
import { IReuFixedMatcherPort } from '../ports/reu-fixed-matcher.port';

export class CadastrarPessoaUseCase extends CadastroBaseUseCase {
  constructor(
    cadastroGateway: ICadastroIilexGateway,
    private readonly env: IEnvironmentPort,
    private readonly reuMatcher: IReuFixedMatcherPort,
    logger: CadastroLoggerPort,
  ) {
    super(cadastroGateway, logger);
  }

  async execute(
    processo: CadastrarPessoaProcessoInput,
    tipoParte: string,
  ): Promise<string[]> {
    if (tipoParte === 'autor') {
      return this.cadastrarAutor(processo);
    }

    if (tipoParte === 'reu') {
      return this.cadastrarReu(processo);
    }

    throw new InvalidParteTypeError(tipoParte);
  }

  private async cadastrarAutor(
    processo: CadastrarPessoaProcessoInput,
  ): Promise<string[]> {
    this.validarEntrada(processo, 'CPF_CNPJ');

    const nomes = parsePartes(processo.AUTOR);
    const documentos = parsePartes(processo.CPF_CNPJ);

    const documentosUnicos = new Set();
    const entradasValidas = nomes
      .map((nome, index) => ({
        nome,
        documento: documentos[index] || '',
      }))
      .filter(({ nome, documento }) => {
        if (
          nome.length > 0 &&
          documento.length > 0 &&
          !documentosUnicos.has(documento)
        ) {
          documentosUnicos.add(documento);
          return true;
        }
        return false;
      });

    const idsPessoas: string[] = [];

    for (const { nome, documento } of entradasValidas) {
      const cpfCnpjSemPontuacao = removerPontuacaoNumerica(documento);
      const tipoPessoaInfo = this.identificarTipoPessoa(
        processo,
        cpfCnpjSemPontuacao,
        'autor',
      );

      const resultado = await this.processarCadastro(
        tipoPessoaInfo,
        extractName(nome),
        extractName(documento),
      );

      idsPessoas.push(resultado.id);
    }

    return idsPessoas;
  }

  private async cadastrarReu(
    processo: CadastrarPessoaProcessoInput,
  ): Promise<string[]> {
    const contexto = this.constructor.name;

    try {
      const nomesReuPrincipal = parsePartes(processo.REU_PRINCIPAL);
      const nomes =
        nomesReuPrincipal.length > 0
          ? nomesReuPrincipal
          : parsePartes(processo.REUPRINCIPAL);
      const documentos = parsePartes(processo.CPFCNPJREU);

      const npu = processo?.N_PROCESSO;
      this.logger?.debug?.('Processando cadastro de reus', contexto, [
        {
          operation: 'cadastrarReu_start',
          npu,
          totalNomes: nomes.length,
          totalDocumentos: documentos.length,
        },
      ]);

      const entradasValidas = nomes
        .map((nome, index) => ({
          nome,
          documento: documentos[index] || '',
        }))
        .filter(({ nome, documento }) => nome && documento);

      this.logger?.debug?.('Entradas validas identificadas', contexto, [
        {
          operation: 'cadastrarReu_validated',
          npu,
          totalValidas: entradasValidas.length,
        },
      ]);

      const idsPessoas: string[] = [];
      const reusParaCadastrar: { nome: string; documento: string }[] = [];

      this.logger?.debug?.('Iniciando verificacao de reus fixos', contexto, [
        {
          operation: 'cadastrarReu_checkFixed',
          npu,
          totalEntradas: entradasValidas.length,
        },
      ]);

      const nomesEntrada = entradasValidas.map((e) => e.nome);
      const { matchedRules, fixedNormalizedNames, matchedRuleIdToNome } =
        this.reuMatcher.findMatchedRules(nomesEntrada);

      for (const [ruleId, nome] of matchedRuleIdToNome) {
        this.logger?.log?.('Reu fixo identificado', contexto, [
          {
            operation: 'cadastrarReu_fixedFound',
            npu,
            id: ruleId,
            nome,
            nomeNormalizado: this.reuMatcher.normalizarTexto(nome),
          },
        ]);
      }

      this.logger?.debug?.('Verificacao de reus fixos concluida', contexto, [
        {
          operation: 'cadastrarReu_checkFixed_complete',
          npu,
          totalEncontrados: matchedRules.size,
        },
      ]);

      for (const [, rule] of matchedRules) {
        const idFinal = this.env.isProd() ? rule.id : (rule.idDev ?? rule.id);
        idsPessoas.push(idFinal);
        this.logger?.log?.('ID de reu fixo adicionado', contexto, [
          {
            operation: 'cadastrarReu_fixedAdded',
            npu,
            idFinal,
            ambiente: this.env.isProd() ? 'production' : 'non-production',
          },
        ]);
      }

      for (const { nome, documento } of entradasValidas) {
        if (!fixedNormalizedNames.has(this.reuMatcher.normalizarTexto(nome))) {
          reusParaCadastrar.push({ nome, documento });
        }
      }

      if (reusParaCadastrar.length > 0) {
        this.logger?.debug?.('Iniciando cadastro de reus nao fixos', contexto, [
          {
            operation: 'cadastrarReu_processNonFixed',
            npu,
            totalParaCadastrar: reusParaCadastrar.length,
          },
        ]);
      }

      for (const { nome, documento } of reusParaCadastrar) {
        try {
          const cpfCnpjSemPontuacao = removerPontuacaoNumerica(documento);
          const tipoPessoaInfo = this.identificarTipoPessoa(
            processo,
            cpfCnpjSemPontuacao,
            'reu',
          );

          if (!tipoPessoaInfo) {
            this.logger?.error?.(
              'Tipo de pessoa nao identificado',
              undefined,
              contexto,
              [
                {
                  operation: 'cadastrarReu_error',
                  npu,
                  nome,
                  documento,
                },
              ],
            );
            continue;
          }

          const resultado = await this.processarCadastro(
            tipoPessoaInfo,
            extractName(nome),
            extractName(documento),
          );

          if (!resultado || !resultado.id) {
            this.logger?.error?.(
              'Falha ao cadastrar pessoa',
              undefined,
              contexto,
              [
                {
                  operation: 'cadastrarReu_error',
                  npu,
                  nome,
                  documento,
                },
              ],
            );
            continue;
          }

          idsPessoas.push(resultado.id);
          this.logger?.log?.('Reu cadastrado com sucesso', contexto, [
            {
              operation: 'cadastrarReu_success',
              npu,
              nome,
              id: resultado.id,
            },
          ]);
        } catch (error) {
          this.logger?.error?.('Erro ao cadastrar reu', error.stack, contexto, [
            {
              operation: 'cadastrarReu_error',
              npu,
              nome,
              documento,
              error: error.message,
            },
          ]);
        }
      }

      this.logger?.log?.('Cadastro de reus concluido', contexto, [
        {
          operation: 'cadastrarReu_complete',
          npu,
          totalCadastrados: idsPessoas.length,
        },
      ]);

      if (idsPessoas.length === 0) {
        throw new NoDefendantRegisteredError();
      }

      return idsPessoas;
    } catch (error) {
      this.logger?.error?.(
        'Erro no cadastro de reus',
        error instanceof Error ? error.stack : undefined,
        contexto,
        [
          {
            operation: 'cadastrarReu_fatalError',
            npu: processo?.N_PROCESSO,
            error: error instanceof Error ? error.message : String(error),
          },
        ],
      );
      if (
        error instanceof NoDefendantRegisteredError ||
        error instanceof RegisterDefendantFailedError
      ) {
        throw error;
      }
      throw new RegisterDefendantFailedError(
        `Falha ao cadastrar réus: ${error instanceof Error ? error.message : String(error)}`,
        error instanceof Error ? error : undefined,
      );
    }
  }
}
