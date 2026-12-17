import { Inject, Injectable } from '@nestjs/common';
import { obterInformacoesTribunal } from '../../../infrastructure/shared/tribunal-mapper';
import { IPreCapFilaGateway } from '../ports/pre-cap-fila.gateway';
import { PRE_CAP_FILA_GATEWAY } from '../../ports/tokens';

@Injectable()
export class SendDocumentToCaptureProcessUseCase {
  constructor(
    @Inject(PRE_CAP_FILA_GATEWAY)
    private readonly preCapFilaGateway: IPreCapFilaGateway,
  ) {}

  async execute(
    nProcesso: string,
    tribunal?: string,
    portal?: string,
    dataAutuacao?: Date,
    classeProcessual?: string,
    linkProcesso?: string,
    idTipoProc?: number,
    idParamManager?: number,
  ): Promise<void> {
    if (!nProcesso) {
      throw new Error('Numero do processo e obrigatorio');
    }

    let tribunalProcesso = tribunal;
    let portalProcesso = portal;

    if (!tribunalProcesso || !portalProcesso) {
      const infoTribunal = obterInformacoesTribunal(undefined, nProcesso);
      if (!infoTribunal) {
        throw new Error(
          `Nao foi possivel determinar tribunal e portal para o processo ${nProcesso}.`,
        );
      }
      tribunalProcesso = tribunalProcesso ?? infoTribunal.tribunal;
      portalProcesso = portalProcesso ?? infoTribunal.portal;
    }

    const dataAutuacaoValue =
      dataAutuacao instanceof Date && !Number.isNaN(dataAutuacao.getTime())
        ? dataAutuacao
        : undefined;

    await this.preCapFilaGateway.sendDocumentToCaptureProcess(
      nProcesso,
      tribunalProcesso,
      portalProcesso,
      dataAutuacaoValue,
      classeProcessual,
      linkProcesso,
      idTipoProc,
      idParamManager,
    );
  }
}
