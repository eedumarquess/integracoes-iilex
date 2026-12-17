/**
 * Port para atualizar status do processo via HTTP.
 * O adapter deve engolir erros (logar e não lançar).
 */
export type ProcessStatusValue = 'Em Captura' | 'Concluído';

export interface UpdateStatusParams {
  processoId: string;
  dataRecebimento: string;
  formaRecebimento: string;
  status: ProcessStatusValue;
}

export interface ProcessStatusPort {
  updateStatus(params: UpdateStatusParams): Promise<void>;
}
