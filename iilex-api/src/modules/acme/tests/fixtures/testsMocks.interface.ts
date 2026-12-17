import { ProcessoJudicial } from 'src/domain/processo/processo.interface';

export interface DocumentJudicialMock {
  JUSTIÇA: any;
  tipo_imagem: any;
  AUTOR?: any;
  REU_PRINCIPAL?: any;
  ADVOGADO_OFENSOR?: any;
  CLASSE_PROCESSO?: any;
}

export const mockProcessoJudicial: ProcessoJudicial = {
  N_PROCESSO: '123456',
  AUTOR: 'João Silva',
  CPF_CNPJ: '123.456.789-00',
  REUPRINCIPAL: '',
  REU_PRINCIPAL: 'Maria Souza',
  CPFCNPJREU: '987.654.321-00',
  UF: 'SP',
  COMARCA: 'São Paulo',
  ORGAO: 'Justiça Estadual',
  STATUS: 'Ativo',
  DATA_AJUIZAMENTO: '2023-01-01',
  TIPORITOACAO: 'Ordinário',
  VALOR_CAUSA: '10000.00',
  TIPO_DOCUMENTO: 'PDF',
  PATH: '/caminho/do/documento.pdf',
  DATA_AUDIENCIA: '2023-06-01',
  DATA_CITACAO: '2023-02-01',
  FASE_PROCESSUAL: 'Instrução',
  JUSTIÇA: 'Estadual',
  CLASSE_PROCESSO: 'Cível',
  ESCRITORIO: 'Escritório A',
  ADVOGADO_OFENSOR: 'Carlos Mendes',
  VARA_CARTORIO: '2ª Vara Cível',
  OBJETO_PRINCIPAL: 'Indenização por Danos Morais',
  FORMA_RECEBIMENTO: 'Depósito Bancário',
  DESCONTOS_CONTA_BANCARIA: '500.00',
  tipo_imagem: 'JPEG',
  PARTES_PROCESSUAIS: {
    ADVOGADO_PARTE_ADVERSA: 'Ana Paula',
    CPF_CNPJ_ADVOGADO: '111.222.333-44',
    NUMERO_OAB: 'OAB/SP 123456',
    FORMA_PARTICAO: 'Contraditório',
  },
};
