export interface AuditLog {
  id: number;
  levelLog: string;
  modulo: string | null;
  operacao: string;
  usuarioId: string | null;
  ipAddress: string | null;
  mensagem: string;
  dadosCriptografados: string | null;
  npu: string | null;
  idExterno: string | null;
  acaoCritica: string | null;
  resultado: string | null;
  stackTrace: string | null;
  timestamp: Date;
  retentionUntil: Date | null;
}
