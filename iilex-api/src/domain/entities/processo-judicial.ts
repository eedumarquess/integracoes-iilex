export interface ProcessoJudicial {
  N_PROCESSO: string; // Identificador unico do processo
  AUTOR: string; // Nome completo do autor principal do processo
  CPF_CNPJ: string; // CPF/CNPJ do autor principal
  REUPRINCIPAL: string;
  REU_PRINCIPAL: string; // Nome completo do reu principal do processo.
  CPFCNPJREU: string; // CPF/CNPJ do reu principal.
  UF: string; // Identificacao da UF onde o processo esta em tramitacao.
  COMARCA: string; // Identificacao da Comarca onde o processo esta em tramitacao.
  ORGAO: string; // Identificacao do tipo de Justica onde o processo esta em tramitacao.
  STATUS: string; // Indica a situacao do processo no momento do cadastro.
  DATA_AJUIZAMENTO: string; // Data em que o processo foi registrado no tribunal.
  TIPORITOACAO: string; // Classificacao do rito processual aplicavel a acao.
  VALOR_CAUSA: string; // Montante financeiro em disputa
  TIPO_DOCUMENTO: string; // Documento em PDF para que a API realize o cadastro no iilex.
  PATH: string; // Documento PDF para que a API realize o cadastro no iilex no submodulo Historico.
  DATA_AUDIENCIA: string; // Data-limite para a realizacao de uma audiencia
  DATA_CITACAO: string;
  FASE_PROCESSUAL: string;
  JUSTIÇA: string;
  CLASSE_PROCESSO: string;
  ESCRITORIO: string;
  ADVOGADO_OFENSOR: string;
  VARA_CARTORIO: string;
  OBJETO_PRINCIPAL: string;
  FORMA_RECEBIMENTO: string;
  DESCONTOS_CONTA_BANCARIA: string;
  tipo_imagem: string;
  PARTES_PROCESSUAIS: {
    ADVOGADO_PARTE_ADVERSA: string;
    CPF_CNPJ_ADVOGADO: string;
    NUMERO_OAB: string;
    FORMA_PARTICAO: string;
  };
}
