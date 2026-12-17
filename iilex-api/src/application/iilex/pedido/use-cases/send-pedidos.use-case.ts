import type { IilexApiPort } from '../../core/ports/iilex-api.port';

export class SendPedidosUseCase {
  constructor(private readonly iilexApi: IilexApiPort) {}

  async execute(params: Record<string, any>): Promise<any> {
    return this.iilexApi.post('/api/public/v1/update/modulo/Pedidos', params);
  }
}
