import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Status } from '../../../domain/enums/status';

@Entity({ name: 'acme_documentos_status' })
export class DocumentStatusEntity {
  @PrimaryGeneratedColumn({ name: 'id' })
  id: number;

  @Column({ name: 'npu', type: 'varchar', length: 4000, nullable: true })
  npu: string;

  @Column({ name: 'status', type: 'varchar', length: 4000, nullable: true })
  status: Status;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
