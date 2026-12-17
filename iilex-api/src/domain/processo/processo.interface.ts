export type { ProcessoJudicial } from '../entities/processo-judicial';

export interface ProcessoApiData {
  idusuario1: string;
  idusuario2: string;
  idusuario3: string;
  opcao1: string;
  texto1: string;
  texto2: string;
  texto3: string;
  texto4: string;
  idpessoa1: string;
  idpessoa2: string;
  idpessoa3: string;
  idestado1: string;
  idcidade1: string;
  idtabaux1: string;
  idtabaux2: string;
  idtabaux3: string;
  idtabaux5: string;
  idtabaux6: string;
  idtabaux8: string;
  idtabaux11: string;
  idtabaux16: string;
  idtabaux28: string;
  data1: string;
  data2: string;
  data4: string;
  moeda5: string;
  PATH?: string;
  Arquivo: {
    idprocesso: string;
    idtipoarquivo1: string;
    texto1: string;
    data1: string;
    memo1: string;
    dtinclusao1: string;
  };
  Histórico: {
    Data_do_histórico: string;
    Data_do_Cadastro: string;
    Usuário_cadastro: string;
    Descrição: string;
    Farol: string;
    idtipohistorico1: string;
    idprocesso: string;
  };
}

export interface ReturnedProcessIilex {
  Pasta_iiLex: string;
  Escritório_Responsável: string;
  Principal: null | string;
  Fase: string;
  'Nº_do_Processo_/_Nº_do_CNJ': string;
  Classe_do_Processo: string;
  Autor_principal: string;
  'CPF/CNPJ_Autor_principal': string;
  Réu_principal: string;
  'CPF/CNPJ_Réu_principal': string;
  Advogado_ofensor: string;
  'Possui_Terceiro_Interessado?': null | string;
  UF: string;
  Comarca: string;
  'Vara/Cartório': null | string;
  Justiça: string;
  Status: string;
  Objeto_Principal_da_ação: string;
  Instância: null | string;
  Data_de_ajuizamento: string;
  Data_de_Citação: null | string;
  Forma_de_Recebimento: null | string;
  Valor_da_Causa: string;
  Tipo_de_Rito_da_Ação: string;
  Risco_atribuído: null | string;
  Produto: string;
  Data_de_encerramento: null | string;
  Motivo_de_encerramento: null | string;
  Responsável: string;
  Data_de_cadastro: string;
  Cadastrante: string;
  Esfera: null | string;
  idregistro: string;
}

export interface PartesProcessuais {
  idprocesso: string;
  partes: {
    Nome: string;
    Forma_de_Participação: string;
  }[];
}

export interface Pedidos {
  idprocesso: string;
  pedidos: {
    idpessoa1: string;
    idpessoa2: string;
    texto1: string;
    idtabaux6: string;
    moeda1: number;
    idtabaux12: string;
  }[];
}
