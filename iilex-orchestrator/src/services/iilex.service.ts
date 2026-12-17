import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import axios from 'axios';
import { EnvironmentConfig } from '../config/environment.config';

function getBasicAuthHeader(username: string, password: string): string {
  const credentials = `${username}:${password}`;
  const base64Credentials = Buffer.from(credentials).toString('base64');
  return `Basic ${base64Credentials}`;
}

@Injectable()
export class IilexService {
  private readonly logger = new Logger(IilexService.name);
  private readonly iilexConfig = EnvironmentConfig.getIilexConfig();

  private buildQueryParams(params: Record<string, any>): string {
    return Object.entries(params)
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join('&');
  }

  private async makeRequest(method: 'get' | 'post', url: string, data?: any, headers?: any): Promise<any> {
    try {
      const response = await axios({
        method,
        url,
        data,
        headers: {
          Authorization: getBasicAuthHeader(this.iilexConfig.username, this.iilexConfig.password),
          Accept: 'application/json',
          ...headers,
        },
      });
      return response.data;
    } catch (error) {
      throw new InternalServerErrorException(`Iilex - Erro na requisição para ${url}. ${error}`);
    }
  }

  async queryModulesAndSubmodules({ module, params }: { module: number; params: Record<string, any> }): Promise<any> {
    const queryParams = this.buildQueryParams(params);
    const fullUrl = `${this.iilexConfig.url}/api/public/v1/dados?idmodulo=${module}&${queryParams}`;

    this.logger.debug('IILEX Request', { url: fullUrl, method: 'GET', module, params });

    return this.makeRequest('get', fullUrl);
  }

  async verificarProcessoExistente(numeroProcesso: string): Promise<boolean> {
    try {
      const processoIilex = await this.queryModulesAndSubmodules({
        module: 1,
        params: { texto1: `'${numeroProcesso}'` },
      });

      // Verifica se a resposta contém dados do processo usando a estrutura correta
      return processoIilex.registros?.registro?.length > 0;
    } catch (error) {
      this.logger.error(
        `Erro ao verificar processo ${numeroProcesso} na API IILEX: ${error.message}`,
        error.stack,
        { numeroProcesso, operation: 'verificarProcessoExistente' }
      );
      return false;
    }
  }

  async buscarProcesso(numeroProcesso: string): Promise<any> {
    try {
      const processoIilex = await this.queryModulesAndSubmodules({
        module: 1,
        params: { texto1: `'${numeroProcesso}'` },
      });

      // Retorna o primeiro registro se existir
      return processoIilex.registros?.registro?.length > 0 ? processoIilex.registros.registro[0] : null;
    } catch (error) {
      this.logger.error(
        `Erro ao buscar processo ${numeroProcesso} na API IILEX: ${error.message}`,
        error.stack,
        { numeroProcesso, operation: 'buscarProcesso' }
      );
      throw new Error(`Erro ao buscar processo na API IILEX: ${error.message}`);
    }
  }

  async verificarMultiplosProcessos(numerosProcessos: string[]): Promise<Map<string, boolean>> {
    const resultados = new Map<string, boolean>();

    // Processa cada processo individualmente para garantir precisão
    for (const numeroProcesso of numerosProcessos) {
      try {
        const existe = await this.verificarProcessoExistente(numeroProcesso);
        resultados.set(numeroProcesso, existe);
      } catch (error) {
        this.logger.error(
          `Erro ao verificar processo ${numeroProcesso}: ${error.message}`,
          error.stack,
          { numeroProcesso, operation: 'verificarMultiplosProcessos' }
        );
        resultados.set(numeroProcesso, false);
      }
    }

    return resultados;
  }
} 