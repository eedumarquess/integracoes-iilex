import { Injectable } from '@nestjs/common';
import type { AgendaAcmePort } from '../../application/acme/ports';
import { AgendaService } from '../../modules/agenda/agenda.service';

@Injectable()
export class AgendaAcmeAdapter implements AgendaAcmePort {
  constructor(private readonly agendaService: AgendaService) {}

  async sendAgendaAutomatization(
    idProcesso: string | number,
    params: Record<string, unknown>,
  ): Promise<void> {
    await this.agendaService.sendAgendaAutomatization(
      idProcesso,
      params as any,
    );
  }
}
