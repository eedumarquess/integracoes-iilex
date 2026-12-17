import {
  ConfiguracoesModuloPort,
  GetInfoByConfigurationResult,
} from '../ports/configuracoes-modulo.port';

export class GetInfoByConfigurationUseCase {
  constructor(private readonly configuracoesPort: ConfiguracoesModuloPort) {}

  async execute(
    idModulo: number,
    nomeSubmodulo: string,
    campoTabela: string,
    requestString: string,
  ): Promise<GetInfoByConfigurationResult> {
    return this.configuracoesPort.getValorEncontrado(
      idModulo,
      nomeSubmodulo,
      campoTabela,
      requestString,
    );
  }
}
