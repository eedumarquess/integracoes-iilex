import { changeToExtendedStateName } from '../../../domain/shared/state-name-mapper';
import { ProcessoJudicial } from '../../../domain/processo/processo.interface';

export function getIIlexFieldsToUpdate(document: ProcessoJudicial) {
  return [
    {
      field: 'UF',
      idModulo: 1,
      nomeSubmodulo: 'Judicial',
      campoTabela: 'idestado1',
      value: changeToExtendedStateName(document.UF),
    },
    {
      field: 'COMARCA',
      idModulo: 1,
      nomeSubmodulo: 'Judicial',
      campoTabela: 'idcidade1',
      value: document.COMARCA,
    },
    {
      field: 'FASE_PROCESSUAL',
      idModulo: 1,
      nomeSubmodulo: 'Judicial',
      campoTabela: 'idtabaux5',
      value: document.FASE_PROCESSUAL,
    },
    {
      field: 'TIPORITOACAO',
      idModulo: 1,
      nomeSubmodulo: 'Judicial',
      campoTabela: 'idtabaux11',
      value: document.TIPORITOACAO,
    },
    {
      field: 'CLASSE_PROCESSO',
      idModulo: 1,
      nomeSubmodulo: 'Judicial',
      campoTabela: 'idtabaux16',
      value: document.CLASSE_PROCESSO,
    },
    {
      field: 'JUSTIÇA',
      idModulo: 1,
      nomeSubmodulo: 'Judicial',
      campoTabela: 'idtabaux6',
      value: document.JUSTIÇA,
    },
    {
      field: 'OBJETO PRINCIPAL DA AÇÃO',
      idModulo: 1,
      nomeSubmodulo: 'Judicial',
      campoTabela: 'idtabaux28',
      value: document['OBJETO_PRINCIPAL'],
    },
    {
      field: 'tipo_imagem',
      idModulo: 1,
      nomeSubmodulo: 'Judicial',
      campoTabela: 'idtabaux1',
      value: document.tipo_imagem,
    },
  ];
}
