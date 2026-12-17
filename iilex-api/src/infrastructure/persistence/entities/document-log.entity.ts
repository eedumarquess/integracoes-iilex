import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'acme_logs' })
export class DocumentLogEntity {
  @PrimaryGeneratedColumn({ name: 'id' })
  id: number;

  @Column({ name: 'id_documento_origem', type: 'bigint', nullable: true })
  idDocumentoOrigem: number | null;

  @Column({ name: 'npu', type: 'varchar', length: 50, nullable: true })
  npu: string | null;

  @Column({
    name: 'correlation_id',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  @Index('idx_acme_logs_correlation_id')
  correlationId: string | null;

  @CreateDateColumn({ name: 'timestamp', type: 'timestamp' })
  timestamp: Date;

  @Column({ name: 'level_log', type: 'varchar', length: 20 })
  levelLog: string;

  @Column({ name: 'modulo', type: 'varchar', length: 100 })
  modulo: string;

  @Column({ name: 'operacao', type: 'varchar', length: 100 })
  operacao: string;

  @Column({ name: 'mensagem', type: 'varchar', length: 500 })
  mensagem: string;

  @Column({ name: 'id_externo', type: 'varchar', length: 100, nullable: true })
  idExterno: string | null;

  @Column({ name: 'codigo_erro', type: 'varchar', length: 100, nullable: true })
  codigoErro: string | null;

  @Column({ name: 'detalhes_erro', type: 'text', nullable: true })
  detalhesErro: string | null;

  @Column({ name: 'stack_trace', type: 'text', nullable: true })
  stackTrace: string | null;
}
