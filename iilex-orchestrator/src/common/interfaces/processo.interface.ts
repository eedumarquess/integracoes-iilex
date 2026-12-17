export interface Processo {
  id: string;
  numero: string;
  tribunal: string;
  dataCriacao: Date;
  status: string;
}

export interface ProcessoVinculado {
  processoOriginalId: string;
  processoVinculadoId: string;
  dataVinculacao: Date;
}

export interface VinculoPendente {
  id: string;
  processoOriginalId: string;
  novoProcessoId: string;
  tentativas: number;
  dataCriacao: Date;
  dataUltimaTentativa: Date;
} 