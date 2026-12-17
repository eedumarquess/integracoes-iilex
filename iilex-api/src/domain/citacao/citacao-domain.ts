/**
 * Regras puras do domínio de citação.
 * Sem dependências de framework, fs, path, process.env ou serviços externos.
 */

import type { TribunalInfo } from './tribunal-info';
import { MissingNpuError } from './errors/missing-npu.error';

/** Documento mínimo para resolução de data (campos usados pelo use case). */
export interface DocumentoParaData {
  DATA_CITACAO?: string | Date;
  DATA_AJUIZAMENTO?: string | Date;
}

/** Documento mínimo para validação de NPU. */
export interface DocumentoParaNpu {
  N_PROCESSO?: string;
}

/**
 * Converte string no formato DD/MM/YYYY para SQL YYYY-MM-DD.
 * Se já estiver em YYYY-MM-DD, retorna a própria string (ou null se inválido).
 */
function formatDateToSQL(dateString: string | null | undefined): string | null {
  if (!dateString || typeof dateString !== 'string') {
    return null;
  }
  const trimmed = dateString.trim();
  if (!trimmed) return null;
  try {
    const datePartes = trimmed.split('/');
    if (datePartes.length === 3) {
      const [day, month, year] = datePartes;
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return trimmed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Resolve data formatada para uso no Iilex (prioridade: DATA_CITACAO → DATA_AJUIZAMENTO → hoje).
 * Aceita string ou Date nos campos; retorna string YYYY-MM-DD.
 */
export function resolveDataFormatada(document: DocumentoParaData): string {
  const dataCitacao = document.DATA_CITACAO;
  const dataAjuizamento = document.DATA_AJUIZAMENTO;

  if (dataCitacao != null) {
    if (typeof dataCitacao === 'string') {
      const sql = formatDateToSQL(dataCitacao);
      if (sql) return sql;
    }
    if (dataCitacao instanceof Date && !Number.isNaN(dataCitacao.getTime())) {
      return dataCitacao.toISOString().split('T')[0];
    }
  }

  if (dataAjuizamento != null) {
    if (typeof dataAjuizamento === 'string') {
      const sql = formatDateToSQL(dataAjuizamento);
      if (sql) return sql;
    }
    if (
      dataAjuizamento instanceof Date &&
      !Number.isNaN(dataAjuizamento.getTime())
    ) {
      return dataAjuizamento.toISOString().split('T')[0];
    }
  }

  return new Date().toISOString().split('T')[0];
}

/**
 * Retorna o portal para envio: "TODOS" se tem múltiplos portais, senão o portal do tribunal.
 */
export function resolvePortalParaEnvio(tribunalInfo: TribunalInfo): string {
  return tribunalInfo.temMultiplosPortais ? 'TODOS' : tribunalInfo.portal;
}

/**
 * Garante que o documento possui N_PROCESSO válido.
 * Lança MissingNpuError se ausente ou vazio; retorna o NPU trimado.
 */
export function assertNpu(document: DocumentoParaNpu): string {
  const npu = document.N_PROCESSO;
  if (typeof npu !== 'string' || npu.trim().length === 0) {
    throw new MissingNpuError();
  }
  return npu.trim();
}
