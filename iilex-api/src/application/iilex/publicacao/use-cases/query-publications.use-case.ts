import type { IilexApiPort } from '../../core/ports/iilex-api.port';

export class QueryPublicationsUseCase {
  constructor(private readonly iilexApi: IilexApiPort) {}

  async execute(justiçaSigla: string, texto6: string): Promise<any> {
    return this.iilexApi.get(
      `/api/public/v1/publicacoes?Justiça='${justiçaSigla}&texto6=${texto6}`,
    );
  }
}
