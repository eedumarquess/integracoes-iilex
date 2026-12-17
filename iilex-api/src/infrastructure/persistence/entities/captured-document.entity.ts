import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'acme_finalizados_json' })
export class CapturedDocumentEntity {
  @PrimaryGeneratedColumn({ name: 'id_documento' })
  idDocumento: number;

  @Column({
    name: 'processo_judicial',
    type: 'varchar',
    length: 4000,
    nullable: true,
  })
  processoJudicial: string | null;

  @Column({
    name: 'partes_processuais',
    type: 'varchar',
    length: 4000,
    nullable: true,
  })
  partesProcessuais: string | null;
}
