export interface TribunalInfoOutput {
  isSegundaInstancia: boolean;
  temMultiplosPortais: boolean;
  portaisDisponiveis: string[];
  portalRecomendado: string;
}

export interface GetVinculadoOutput {
  success: boolean;
  message: string;
  processo: string;
  processoOrigem?: string;
  tribunal: string;
  portal?: string;
  uf: string;
  dataEnvio: Date;
  resultadoCaptura?: unknown;
  tribunalInfo: TribunalInfoOutput;
  dadosProcessoIilex?: unknown;
  dadosProcessoOrigemIilex?: unknown;
  idRegistroProcesso?: string;
  idRegistroProcessoOrigem?: string;
}
