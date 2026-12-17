export interface AgendaAcmePort {
  sendAgendaAutomatization(
    idProcesso: string | number,
    params: Record<string, unknown>,
  ): Promise<void>;
}
