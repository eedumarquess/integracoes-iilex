/**
 * Tipo de retorno do tribunal para o domínio de citação.
 * Alinhado ao retorno de obterInformacoesTribunal (utils/tribunalMapper).
 */
export interface TribunalInfo {
  tribunal: string;
  portal: string;
  uf: string;
  isSegundaInstancia: boolean;
  temMultiplosPortais: boolean;
  portaisDisponiveis: string[];
  portalRecomendado: string;
}
