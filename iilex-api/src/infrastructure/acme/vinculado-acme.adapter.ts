import { Injectable } from '@nestjs/common';
import type { VinculadoAcmePort } from '../../application/acme/ports';
import { VinculadosService } from '../../modules/vinculados/vinculados.service';

@Injectable()
export class VinculadoAcmeAdapter implements VinculadoAcmePort {
  constructor(private readonly vinculadosService: VinculadosService) {}

  async processarVinculado(
    idDocumento: string,
    document: Record<string, unknown>,
  ): Promise<void> {
    await this.vinculadosService.getVinculado(idDocumento, document as any);
  }
}
