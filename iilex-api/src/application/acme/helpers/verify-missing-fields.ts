import { ProcessoJudicial } from '../../../domain/processo/processo.interface';

export function verifyMissingFields(adaptedData: ProcessoJudicial) {
  const mandatoryFields = [
    'N_PROCESSO',
    'UF',
    'COMARCA',
    'FASE_PROCESSUAL',
    'JUSTIÇA',
    'TIPORITOACAO',
    'DATA_AJUIZAMENTO',
    'VALOR_CAUSA',
  ];

  const missingFields = mandatoryFields.filter(
    (field) => !adaptedData[field] || adaptedData[field] === '',
  );

  const hasReuPrincipal =
    (adaptedData['REU_PRINCIPAL'] && adaptedData['REU_PRINCIPAL'] !== '') ||
    (adaptedData['REUPRINCIPAL'] && adaptedData['REUPRINCIPAL'] !== '');

  if (!hasReuPrincipal) {
    missingFields.push('REU_PRINCIPAL');
  }

  return missingFields;
}
