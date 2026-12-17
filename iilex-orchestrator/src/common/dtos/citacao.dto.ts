export class CitacaoDto {
  processoId: string;
  dataRecebimento: Date;
  formaRecebimento: string;
  status?: string; // Campo opcional para status
  document?: any; // Campo opcional para documento
  idManager?: string; // Campo opcional para idManager
} 