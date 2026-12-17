/**
 * Shape compatível com o retorno atual do CitacaoService.
 */
export interface ProcessarCitacaoTribunalInfo {
  isSegundaInstancia: boolean;
  temMultiplosPortais: boolean;
  portaisDisponiveis: string[];
  portalRecomendado: string;
}

export interface ProcessarCitacaoOutput {
  success: boolean;
  message: string;
  processo: string;
  tribunal: string;
  portal: string;
  uf: string;
  dataEnvio: Date;
  resultadoCaptura: unknown | null;
  tribunalInfo: ProcessarCitacaoTribunalInfo;
}
