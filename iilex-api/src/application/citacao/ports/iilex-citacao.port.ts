/**
 * Port para operações Iilex usadas pelo use case de citação.
 */

/** Discriminated union: se exists=true então idProcesso é obrigatório (parsing no adapter). */
export type QueryProcessResult =
  | { exists: true; idProcesso: string }
  | { exists: false };

export interface IilexCitacaoPort {
  queryProcessByNpu(npu: string): Promise<QueryProcessResult>;

  updateProcess(
    npu: string,
    payload: { data12: string; idtabaux1: string },
  ): Promise<void>;

  /**
   * Envia histórico. sourcePath deve ser o caminho final acessível no FS (mesmo usado em exists).
   */
  sendHistorico(
    input: HistoricoCitacaoInput,
    sourcePath: string,
  ): Promise<void>;

  getIdTabAux1ByFormaRecebimento(forma: string): Promise<string>;
}

export interface HistoricoCitacaoInput {
  Data_do_histórico: string;
  Data_do_Cadastro: string;
  Usuário_cadastro: string;
  Descrição: string;
  Farol: string;
  Histórico: string;
  idprocesso: string;
  tipoArquivoId: number;
}
