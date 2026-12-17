/**
 * Porta de configuração do fluxo Send Historico (path da API e default tipo arquivo).
 * A implementação fica na infra (env/const).
 */
export interface SendHistoricoConfigPort {
  getHistoricosPath(): string;
  getDefaultTipoArquivoId(): number;
}
