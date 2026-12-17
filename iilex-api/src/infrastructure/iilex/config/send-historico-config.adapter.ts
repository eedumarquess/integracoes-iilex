import { SendHistoricoConfigPort } from '../../../application/iilex/historico/ports/send-historico-config.port';

/** Path do endpoint de históricos na API IILEX (infra/config). */
const HISTORICOS_PATH =
  '/api/public/v1/insert/modulo/Judicial/submodulo/historicos';

export class SendHistoricoConfigAdapter implements SendHistoricoConfigPort {
  getHistoricosPath(): string {
    return HISTORICOS_PATH;
  }

  getDefaultTipoArquivoId(): number {
    return process.env.NODE_ENV === 'production' ? 5 : 2;
  }
}
