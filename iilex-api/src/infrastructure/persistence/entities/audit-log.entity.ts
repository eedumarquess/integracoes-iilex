import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'acme_audit_logs' })
export class AuditLogEntity {
  @PrimaryGeneratedColumn({ name: 'id' })
  id: number;

  @Column({ name: 'level_log', type: 'varchar', length: 20 })
  levelLog: string;

  @Column({ name: 'modulo', type: 'varchar', length: 100, nullable: true })
  modulo: string | null;

  @Column({ name: 'operacao', type: 'varchar', length: 100 })
  operacao: string;

  @Column({ name: 'usuario_id', type: 'varchar', length: 100, nullable: true })
  usuarioId: string | null;

  @Column({ name: 'ip_address', type: 'varchar', length: 45, nullable: true })
  ipAddress: string | null;

  @Column({ name: 'mensagem', type: 'text' })
  mensagem: string;

  @Column({ name: 'dados_criptografados', type: 'text', nullable: true })
  dadosCriptografados: string | null;

  @Column({ name: 'npu', type: 'varchar', length: 50, nullable: true })
  npu: string | null;

  @Column({ name: 'id_externo', type: 'varchar', length: 100, nullable: true })
  idExterno: string | null;

  @Column({
    name: 'acao_critica',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  acaoCritica: string | null;

  @Column({ name: 'resultado', type: 'varchar', length: 50, nullable: true })
  resultado: string | null;

  @Column({ name: 'stack_trace', type: 'text', nullable: true })
  stackTrace: string | null;

  @CreateDateColumn({ name: 'log_timestamp', type: 'timestamp' })
  timestamp: Date;

  @Column({ name: 'retention_until', type: 'timestamp', nullable: true })
  retentionUntil: Date | null;
}
