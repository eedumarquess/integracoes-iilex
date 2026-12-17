import { CadastroLoggerPort } from '../ports/cadastro-logger';
import {
  ICadastroIilexGateway,
  PessoaRegistro,
  TipoDocumentoBusca,
} from '../ports/cadastro-iilex.gateway';
import { TipoPessoa } from '../../../domain/enums/tipo-pessoa.enum';
import { TipoPessoaInfo } from '../../../domain/entities/cadastro';
import { removerPontuacaoNumerica } from '../../../domain/shared/document-normalizer';
import { IntegrationError, InvalidInputError } from '../errors';
import { ProcessoInputMinimoDto } from '../dtos/processo-input-minimo.dto';
import { parseJusticaCodigo, getJusticaLabel } from '../domain/justica-codigo';

export type ProcessarCadastroResult =
  | { tipo: 'EXISTENTE'; id: string; pessoa: PessoaRegistro }
  | { tipo: 'CRIADA'; id: string; pessoa: null };

export abstract class CadastroBaseUseCase {
  constructor(
    protected readonly cadastroGateway: ICadastroIilexGateway,
    protected readonly logger?: CadastroLoggerPort,
  ) {}

  protected validarEntrada(
    processo: ProcessoInputMinimoDto,
    campoDocumento: string,
  ) {
    if (!processo) {
      this.logger?.error?.(
        `[validarEntrada] Processo é nulo ou indefinido. Campo esperado: ${campoDocumento}`,
        undefined,
        this.constructor.name,
      );
      throw new InvalidInputError(
        `Erro na validação de entrada: processo é nulo ou indefinido. Campo esperado: ${campoDocumento}`,
      );
    }

    if (!processo[campoDocumento]) {
      this.logger?.error?.(
        `[validarEntrada] Campo '${campoDocumento}' está vazio ou indefinido.`,
        undefined,
        this.constructor.name,
        {
          campo: campoDocumento,
          valor: processo[campoDocumento],
          processoKeys: Object.keys(processo),
        },
      );
      throw new InvalidInputError(
        `Erro na validação de entrada: campo '${campoDocumento}' é obrigatório mas está vazio ou indefinido.`,
      );
    }
  }

  protected identificarTipoPessoa(
    processo: ProcessoInputMinimoDto,
    documento: string,
    tipoParte: string,
  ): TipoPessoaInfo | null {
    if (!documento || documento.trim().length === 0) {
      throw new InvalidInputError(
        'Documento é obrigatório para identificar o tipo de pessoa',
      );
    }

    if (!processo) {
      throw new InvalidInputError('Informações do processo são obrigatórias');
    }

    const justicaCodigo = parseJusticaCodigo(processo.JUSTIÇA);
    const tipoProcessoLabel = getJusticaLabel(justicaCodigo);

    if (!tipoParte || tipoParte.trim().length === 0) {
      throw new InvalidInputError('Tipo de parte é obrigatório');
    }

    const documentoLimpo = removerPontuacaoNumerica(documento);

    if (documentoLimpo.length === 11) {
      return {
        tipoPessoa: TipoPessoa.FISICA,
        tipoDocumento: 'cpf' as TipoDocumentoBusca,
        tipoParte: tipoParte,
        tipoProcesso: tipoProcessoLabel,
      };
    }

    if (documentoLimpo.length === 14) {
      return {
        tipoPessoa: TipoPessoa.JURIDICA,
        tipoDocumento: 'cnpj' as TipoDocumentoBusca,
        tipoParte: tipoParte,
        tipoProcesso: tipoProcessoLabel,
      };
    }

    throw new InvalidInputError(
      'Documento inválido: deve ser CPF (11 dígitos) ou CNPJ (14 dígitos)',
    );
  }

  protected async processarCadastro(
    tipoPessoaInfo: TipoPessoaInfo,
    nome: string,
    documento: string,
    oab?: string,
    escritorio?: string,
  ): Promise<ProcessarCadastroResult> {
    try {
      if (!nome || nome.trim().length === 0) {
        throw new InvalidInputError('Nome é obrigatório para o cadastro');
      }

      if (tipoPessoaInfo.tipoPessoa === TipoPessoa.ADVOGADO) {
        if (!oab || oab.trim().length === 0) {
          throw new InvalidInputError(
            'Número OAB é obrigatório para advogados',
          );
        }
      }

      if (tipoPessoaInfo.tipoPessoa !== TipoPessoa.ADVOGADO) {
        if (!documento || documento.trim().length === 0) {
          throw new InvalidInputError(
            'Documento é obrigatório para pessoas físicas e jurídicas',
          );
        }
      }

      const tipoDoc: TipoDocumentoBusca | undefined =
        tipoPessoaInfo.tipoDocumento === 'cpf' ||
        tipoPessoaInfo.tipoDocumento === 'cnpj'
          ? tipoPessoaInfo.tipoDocumento
          : undefined;
      const pessoaExistente = await this.verificarExistenciaPessoa(
        tipoDoc,
        documento,
        nome,
      );

      if (pessoaExistente.length > 0) {
        return {
          tipo: 'EXISTENTE',
          id: pessoaExistente[0].idregistro,
          pessoa: pessoaExistente[0],
        };
      }

      const responseCadastro = await this.cadastroGateway.insertPessoa({
        tipoPessoa: tipoPessoaInfo?.tipoPessoa || TipoPessoa.FISICA,
        tipoProcesso: tipoPessoaInfo?.tipoProcesso || '',
        nome,
        documento,
        oab,
        escritorio,
        tipoParte: tipoPessoaInfo?.tipoParte,
      });

      if (!responseCadastro || !responseCadastro.id) {
        throw new InvalidInputError('Falha ao cadastrar pessoa no sistema');
      }

      return { tipo: 'CRIADA', id: responseCadastro.id, pessoa: null };
    } catch (error) {
      if (error instanceof InvalidInputError) {
        throw error;
      }
      throw new IntegrationError(
        'Falha ao comunicar com o IIlex',
        error instanceof Error ? error : undefined,
      );
    }
  }

  protected async verificarExistenciaPessoa(
    tipoDocumento: TipoDocumentoBusca,
    documento: string,
    nome?: string,
  ) {
    if (!documento && !nome) {
      throw new InvalidInputError(
        'É necessário fornecer documento ou nome para busca',
      );
    }

    const nomeTrim = nome?.trim();
    if (!documento && (!nomeTrim || nomeTrim.length === 0)) {
      throw new InvalidInputError('Valor de busca inválido');
    }

    let registros: PessoaRegistro[];

    if (documento) {
      const documentoLimpo = removerPontuacaoNumerica(documento);
      const tipo = inferirTipoDocumento(tipoDocumento, documentoLimpo);
      registros = await this.cadastroGateway.findByDocumento(
        tipo,
        documentoLimpo,
      );
      if (nomeTrim && Array.isArray(registros) && registros.length > 0) {
        return filtrarRegistrosPorMesmoNome(
          registros,
          nomeTrim,
          getNomeRegistro,
        );
      }
    } else {
      registros = await this.cadastroGateway.findByNome(nomeTrim!);
    }

    return registros;
  }
}

export function getNomeRegistro(registro: PessoaRegistro): string {
  return registro?.texto1 ?? registro?.nome ?? '';
}

export function filtrarRegistrosPorMesmoNome<T>(
  registros: T[],
  nome: string,
  getNome: (r: T) => string,
): T[] {
  const nomeNormalizado = normalizarNomeParaComparacao(nome);
  return registros.filter(
    (r) => normalizarNomeParaComparacao(getNome(r)) === nomeNormalizado,
  );
}

function normalizarNomeParaComparacao(texto: string): string {
  return (texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

/** Infere tipo de documento apenas por comprimento válido (11 = CPF, 14 = CNPJ). */
function inferirTipoDocumento(
  tipoDocumento: TipoDocumentoBusca | undefined,
  documentoLimpo: string,
): TipoDocumentoBusca {
  if (tipoDocumento === 'cpf' || tipoDocumento === 'cnpj') {
    return tipoDocumento;
  }
  if (documentoLimpo.length === 11) {
    return 'cpf';
  }
  if (documentoLimpo.length === 14) {
    return 'cnpj';
  }
  throw new InvalidInputError(
    'Documento inválido: deve ser CPF (11 dígitos) ou CNPJ (14 dígitos)',
  );
}
