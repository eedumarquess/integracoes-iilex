import type { IilexApiPort } from '../../core/ports/iilex-api.port';

export class ReadPublicationUseCase {
  constructor(private readonly iilexApi: IilexApiPort) {}

  async execute(idPublicação: number): Promise<any> {
    return this.iilexApi.post(`/api/public/v1/publicacoes/ler/${idPublicação}`);
  }
}
