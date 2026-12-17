import { SendHistoricoInput } from '../dto/send-historico-input.dto';

/**
 * Converte params brutos (Record) em SendHistoricoInput.
 * Normaliza descrição a partir de Descrição/Descricao e preserva extraPayload para o POST.
 */
export function toSendHistoricoInput(
  raw: Record<string, unknown>,
  filePath: string,
  idDocumento?: string,
): SendHistoricoInput {
  const descricao = (raw['Descrição'] ?? raw.Descricao ?? raw.descricao) as
    | string
    | undefined;
  const idprocesso = raw.idprocesso;
  const tipoArquivoId = raw.tipoArquivoId as number | undefined;

  return {
    idprocesso: idprocesso as string | number,
    descricao: descricao ?? '',
    filePath,
    idDocumento,
    tipoArquivoId,
    extraPayload: { ...raw },
  };
}

/**
 * Mapper do contrato de integração Iilex para histórico e anexo.
 * Centraliza chaves com acento e casing (Descrição, Histórico, Tipo_de_Arquivo, etc.).
 */
export class IilexHistoricoMapper {
  /**
   * Monta o payload para POST /insert/modulo/Judicial/submodulo/historicos.
   * Não muta basePayload; retorna novo objeto.
   */
  static toHistoricoRequest(
    input: SendHistoricoInput,
    tipoAndamentoId: string | null,
    basePayload?: Record<string, unknown>,
  ): Record<string, unknown> {
    const payload: Record<string, unknown> = basePayload
      ? { ...basePayload }
      : { idprocesso: input.idprocesso };

    payload['Descrição'] = input.descricao;
    payload['Histórico'] = tipoAndamentoId;

    return payload;
  }

  /**
   * Monta o payload para anexar documento ao histórico (SendDocumentUseCase).
   */
  static toDocumentoAnexoPayload(
    input: SendHistoricoInput,
    idHistorico: string | number,
    tipoArquivoId: number,
  ): Record<string, unknown> {
    const dataIso = new Date().toISOString().substring(0, 10);
    return {
      idprocesso: input.idprocesso,
      idhistorico: idHistorico,
      Tipo_de_Arquivo: tipoArquivoId,
      Nome: 'INICIAL',
      Data: dataIso,
      Descrição: input.descricao,
    };
  }
}
