import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'pre_cap_fila', schema: 'app_util' })
export class PreCapFilaEntity {
  @PrimaryColumn({ name: 'id_captura', type: 'integer' })
  idCaptura: number;

  @Column({ name: 'n_processo', type: 'varchar', length: 255 })
  nProcesso: string;

  @Column({ name: 'data_autuacao', type: 'timestamp', nullable: true })
  dataAutuacao: Date | null;

  @Column({ name: 'data_captura', type: 'timestamp' })
  dataCaptura: Date;

  @Column({ name: 'id_param_pesquisa', type: 'integer' })
  idParamPesquisa: number;

  @Column({ name: 'portal', type: 'varchar', length: 255 })
  portal: string;

  @Column({ name: 'tribunal', type: 'varchar', length: 255 })
  tribunal: string;

  @Column({ name: 'id_status', type: 'integer' })
  idStatus: number;

  @Column({ name: 'id_documento', type: 'integer', nullable: true })
  idDocumento: number | null;

  @Column({
    name: 'link_processo',
    type: 'varchar',
    length: 1000,
    nullable: true,
  })
  linkProcesso: string | null;

  @Column({ name: 'id_param_manager', type: 'integer', nullable: true })
  idParamManager: number | null;

  @Column({ name: 'id_tipo_proc', type: 'integer', nullable: true })
  idTipoProc: number | null;

  @Column({
    name: 'classe_processual',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  classeProcessual: string | null;

  @Column({ name: 'data_atualizacao', type: 'timestamp' })
  dataAtualizacao: Date;
}
