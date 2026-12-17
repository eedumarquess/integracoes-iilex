import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'acme_processos_espera', schema: 'app_util' })
export class ProcessoEsperaEntity {
  @PrimaryColumn({ name: 'id', type: 'integer' })
  id: number;

  @Column({ name: 'npu', type: 'varchar', length: 255 })
  npu: string;

  @Column({ name: 'status', type: 'varchar', length: 255 })
  status: string;

  @Column({
    name: 'idmanager_citacao',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  idManagerCitacao: string | null;

  @Column({
    name: 'idmanager_inicial',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  idManagerInicial: string | null;
}
