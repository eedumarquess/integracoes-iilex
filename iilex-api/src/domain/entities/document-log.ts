export interface DocumentLog {
  id: number;
  idDocumentoOrigem: number | null;
  npu: string | null;
  correlationId: string | null;
  timestamp: Date;
  levelLog: string;
  modulo: string;
  operacao: string;
  mensagem: string;
  idExterno: string | null;
  codigoErro: string | null;
  detalhesErro: string | null;
  stackTrace: string | null;
}
