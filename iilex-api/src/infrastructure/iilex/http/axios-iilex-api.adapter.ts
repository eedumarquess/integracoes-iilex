import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosError } from 'axios';
import * as FormData from 'form-data';
import { getBasicAuthHeader } from '../../shared/auth';
import { buildQueryParams } from '../../../domain/iilex/helpers';
import type {
  SendDocumentParams,
  SendDocumentResult,
} from '../../../application/iilex/documento/dto/send-document-input.dto';
import { UploadFailedError } from '../../../application/iilex/documento/errors/upload-failed.error';
import { IilexApiPort } from '../../../application/iilex/core/ports/iilex-api.port';
import { LoggerPort } from '../../../application/iilex/core/ports/logger.port';
import { LOGGER_PORT } from '../../../application/ports/tokens';

@Injectable()
export class AxiosIilexApiAdapter implements IilexApiPort {
  private readonly baseUrl: string;
  private readonly authHeader: string;

  constructor(
    private readonly configService: ConfigService,
    @Inject(LOGGER_PORT)
    private readonly logger: LoggerPort,
  ) {
    const username = this.configService.get<string>('iilex.username');
    const password = this.configService.get<string>('iilex.password');
    this.baseUrl = this.configService.get<string>('iilex.url');
    this.authHeader = getBasicAuthHeader(username, password);
  }

  async get<T = any>(path: string, query?: Record<string, any>): Promise<T> {
    return this.request<T>('get', path, query);
  }

  async post<T = any>(
    path: string,
    query?: Record<string, any>,
    body?: any,
    headers?: Record<string, string>,
  ): Promise<T> {
    return this.request<T>('post', path, query, body, headers);
  }

  async uploadDocumento(
    params: SendDocumentParams,
    fileStream: NodeJS.ReadableStream,
  ): Promise<SendDocumentResult> {
    const path = '/api/public/v1/arquivos/modulo/Judicial/submodulo/documentos';
    const form = new FormData();
    form.append('arquivo', fileStream);
    const headers = form.getHeaders();
    const result = await this.uploadRequest(
      path,
      params as unknown as Record<string, unknown>,
      form,
      headers,
    );
    return result as SendDocumentResult;
  }

  /**
   * Faz o POST multipart com timeout e retry; 4xx/5xx são mapeados para UploadFailedError.
   */
  private async uploadRequest(
    path: string,
    query: Record<string, unknown>,
    data: FormData,
    headers: Record<string, string>,
    retryCount = 0,
  ): Promise<unknown> {
    const maxRetries = 2;
    const timeout = 90000;
    const url = this.buildUrl(path, query as Record<string, any>);

    try {
      const response = await axios({
        method: 'post',
        url,
        data,
        timeout,
        headers: {
          Authorization: this.authHeader,
          Accept: 'application/json',
          ...headers,
        },
        maxRedirects: 5,
        validateStatus: (status) => status < 400,
      });
      return response.data;
    } catch (error: unknown) {
      const err = error as AxiosError<unknown>;
      const isConnectionError =
        err.code === 'ECONNRESET' ||
        err.code === 'ETIMEDOUT' ||
        err.code === 'ESOCKETTIMEDOUT' ||
        err.code === 'ECONNREFUSED' ||
        (err.message &&
          (err.message.includes('socket hang up') ||
            err.message.includes('timeout')));

      if (err.response) {
        const statusCode = err.response.status;
        const message = `Upload documento falhou: HTTP ${statusCode}`;
        this.logger.error(message, err.stack, 'AxiosIilexApiAdapter', [
          {
            operation: 'uploadDocumento_error',
            statusCode,
            url: url.length > 200 ? `${url.substring(0, 200)}...` : url,
          },
        ]);
        throw new UploadFailedError(message, err, statusCode);
      }

      if (isConnectionError && retryCount < maxRetries) {
        const waitTime = (retryCount + 1) * 2000;
        this.logger.warn(
          `Erro de conexao no upload. Tentando novamente em ${waitTime}ms (tentativa ${retryCount + 1}/${maxRetries})`,
          'AxiosIilexApiAdapter',
          [{ operation: 'uploadDocumento_retry', retryCount: retryCount + 1 }],
        );
        await new Promise((resolve) => setTimeout(resolve, waitTime));
        return this.uploadRequest(path, query, data, headers, retryCount + 1);
      }

      const errorMessage = isConnectionError
        ? `Conexao com Iilex interrompida. ${retryCount >= maxRetries ? `Todas as ${maxRetries + 1} tentativas falharam.` : ''}`
        : `Erro no upload: ${err.message ?? 'erro desconhecido'}`;
      this.logger.error(errorMessage, err.stack, 'AxiosIilexApiAdapter', [
        { operation: 'uploadDocumento_error', retryCount },
      ]);
      throw new UploadFailedError(errorMessage, err);
    }
  }

  private buildUrl(path: string, query?: Record<string, any>): string {
    const url = path.startsWith('http')
      ? path
      : `${this.baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;

    if (!query || Object.keys(query).length === 0) {
      return url;
    }

    const queryString = buildQueryParams(query);
    if (!queryString) {
      return url;
    }

    return url.includes('?')
      ? `${url}&${queryString}`
      : `${url}?${queryString}`;
  }

  private async request<T>(
    method: 'get' | 'post',
    path: string,
    query?: Record<string, any>,
    data?: any,
    headers?: Record<string, string>,
    retryCount: number = 0,
  ): Promise<T> {
    const maxRetries = 2;
    const timeout = 90000;
    const url = this.buildUrl(path, query);

    try {
      const response = await axios({
        method,
        url,
        data,
        timeout,
        headers: {
          Authorization: this.authHeader,
          Accept: 'application/json',
          ...headers,
        },
        maxRedirects: 5,
        validateStatus: (status) => status < 500,
      });

      return response.data as T;
    } catch (error: any) {
      const isConnectionError =
        error.code === 'ECONNRESET' ||
        error.code === 'ETIMEDOUT' ||
        error.code === 'ESOCKETTIMEDOUT' ||
        error.code === 'ECONNREFUSED' ||
        error.message?.includes('socket hang up') ||
        error.message?.includes('timeout');

      if (isConnectionError && retryCount < maxRetries) {
        const waitTime = (retryCount + 1) * 2000;
        this.logger.warn(
          `Erro de conexao detectado. Tentando novamente em ${waitTime}ms (tentativa ${retryCount + 1}/${maxRetries})`,
          'AxiosIilexApiAdapter',
          [
            {
              operation: 'request_retry',
              method,
              url: url.length > 200 ? `${url.substring(0, 200)}...` : url,
              errorCode: error.code,
              errorMessage: error.message,
              retryCount: retryCount + 1,
            },
          ],
        );

        await new Promise((resolve) => setTimeout(resolve, waitTime));
        return this.request(method, path, query, data, headers, retryCount + 1);
      }

      let errorMessage = `Erro na requisicao para ${url.length > 200 ? `${url.substring(0, 200)}...` : url}`;

      if (isConnectionError) {
        errorMessage = `Conexao com Iilex foi interrompida (${error.code || 'socket hang up'}). `;
        if (retryCount >= maxRetries) {
          errorMessage += `Todas as ${maxRetries + 1} tentativas falharam. `;
        }
        errorMessage +=
          'Verifique conectividade, timeout do servidor ou sobrecarga da API.';
      } else if (error.response) {
        errorMessage = `Erro HTTP ${error.response.status}: ${error.response.statusText}`;
        if (error.response.data) {
          errorMessage += `. Detalhes: ${JSON.stringify(error.response.data)}`;
        }
      } else if (error.request) {
        errorMessage =
          'Sem resposta do servidor Iilex. Verifique se o servidor esta acessivel.';
      } else {
        errorMessage = `Erro ao configurar requisicao: ${error.message}`;
      }

      this.logger.error(errorMessage, error.stack, 'AxiosIilexApiAdapter', [
        {
          operation: 'request_error',
          method,
          url: url.length > 200 ? `${url.substring(0, 200)}...` : url,
          errorCode: error.code,
          errorMessage: error.message,
          statusCode: error.response?.status,
          retryCount,
        },
      ]);

      throw new Error(`Iilex - ${errorMessage}`);
    }
  }
}
