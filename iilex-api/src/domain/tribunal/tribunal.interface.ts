export interface TribunalMapping {
  tribunal: string;
  portal: string;
}

export interface TribunalMapConfig {
  [key: string]: TribunalMapping | TribunalMapping[];
}

export interface TribunalResult {
  tribunal: string;
  portal: string;
  uf: string;
  isSegundaInstancia: boolean;
  temMultiplosPortais: boolean;
  portaisDisponiveis: string[];
}
