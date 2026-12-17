export interface Citacao {
  id: string;
  processoId: string;
  dataRecebimento: Date;
  formaRecebimento: string;
  status: string;
  dataCriacao: Date;
}

export interface CitacaoPendente {
  id: string;
  processoId: string;
  dataRecebimento: Date;
  formaRecebimento: string;
  tentativas: number;
  dataCriacao: Date;
  dataUltimaTentativa: Date;
  documentPath?: string;
  idManager?: string; 
} 