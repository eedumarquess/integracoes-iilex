import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { CitacaoDto } from '../common/dtos/citacao.dto';
import { ProcessoVinculadoDto } from '../common/dtos/processo-vinculado.dto';

@Injectable()
export class ApiIntegrationService {
  private readonly logger = new Logger(ApiIntegrationService.name);
  private readonly apiUrl = process.env.API_CADASTRO_URL;

  async cadastrarCitacao(data: CitacaoDto) {
    try {
      this.logger.debug('Enviando dados para API externa', {
        url: `${this.apiUrl}/citacoes`,
        processoId: data.processoId,
        operation: 'cadastrarCitacao'
      });
      
      // Formatar dados para a API externa
      const dadosFormatados = {
        processoId: data.processoId,
        dataRecebimento: data.dataRecebimento instanceof Date 
          ? data.dataRecebimento.toISOString() 
          : new Date(data.dataRecebimento).toISOString(),
        formaRecebimento: data.formaRecebimento,
        document: data.document || {
          N_PROCESSO: data.processoId,
          PATH: data.document?.PATH || "" // Usar o PATH do document recebido
        },
        idManager: data.idManager || "MANAGER-001"
      };
      
      this.logger.debug('Dados formatados para envio', {
        processoId: data.processoId,
        formaRecebimento: data.formaRecebimento,
        hasDocument: !!data.document,
        operation: 'cadastrarCitacao'
      });
      
      const response = await axios.post(`${this.apiUrl}/citacoes`, dadosFormatados, {
        headers: { 'Content-Type': 'application/json' }
      });
      
      this.logger.log('Citação cadastrada com sucesso na API externa', {
        processoId: data.processoId,
        status: response.status,
        statusText: response.statusText,
        operation: 'cadastrarCitacao'
      });
      
      const result = response.data;
      return result;
    } catch (error) {
      this.logger.error(
        `Erro ao cadastrar citação na API externa: ${error.message}`,
        error.stack,
        {
          processoId: data.processoId,
          url: `${this.apiUrl}/citacoes`,
          operation: 'cadastrarCitacao'
        }
      );
      throw error;
    }
  }

  async cadastrarProcessoVinculado(data: ProcessoVinculadoDto) {
    try {
      this.logger.debug('Enviando dados de processo vinculado para API externa', {
        url: `${this.apiUrl}/processos-vinculados`,
        processoOriginalId: data.processoOriginalId,
        novoProcessoId: data.novoProcessoId,
        operation: 'cadastrarProcessoVinculado'
      });
      
      // Formatar dados para a API externa
      const dadosFormatados = {
        processoOriginalId: data.processoOriginalId,
        novoProcessoId: data.novoProcessoId,
        document: {
          N_PROCESSO: data.processoOriginalId,
          PROCESSO_ORIGEM: data.novoProcessoId
        }
      };
      
      this.logger.debug('Dados formatados para envio', {
        processoOriginalId: data.processoOriginalId,
        novoProcessoId: data.novoProcessoId,
        operation: 'cadastrarProcessoVinculado'
      });
      
      const response = await axios.post(`${this.apiUrl}/processos-vinculados`, dadosFormatados, {
        headers: { 'Content-Type': 'application/json' }
      });
      
      this.logger.log('Processo vinculado cadastrado com sucesso na API externa', {
        processoOriginalId: data.processoOriginalId,
        novoProcessoId: data.novoProcessoId,
        status: response.status,
        statusText: response.statusText,
        operation: 'cadastrarProcessoVinculado'
      });
      
      const result = response.data;
      return result;
    } catch (error) {
      this.logger.error(
        `Erro ao cadastrar processo vinculado na API externa: ${error.message}`,
        error.stack,
        {
          processoOriginalId: data.processoOriginalId,
          novoProcessoId: data.novoProcessoId,
          url: `${this.apiUrl}/processos-vinculados`,
          operation: 'cadastrarProcessoVinculado'
        }
      );
      throw error;
    }
  }
} 