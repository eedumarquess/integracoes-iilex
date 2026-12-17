import { Injectable, Logger } from '@nestjs/common';
import { CitacaoDto } from '../common/dtos/citacao.dto';
import { ApiIntegrationService } from './api-integration.service';
import { ProcessoCheckerService } from './processo-checker.service';
import { CitacoesPendentesRepository } from '../repositories/citacoes-pendentes.repository';

@Injectable()
export class CitacaoService {
  private readonly logger = new Logger(CitacaoService.name);

  constructor(
    private readonly apiIntegration: ApiIntegrationService,
    private readonly processoChecker: ProcessoCheckerService,
    private readonly citacoesPendentesRepo: CitacoesPendentesRepository
  ) {}

  async handleCitacao(data: CitacaoDto) {
    try {
      this.logger.debug(`Processando citação para processo: ${data.processoId}`);
      this.logger.debug(`Status recebido: ${data.status}`);
      
      // Verificar se é uma remoção de pendência (status "Concluído")
      if (data.status && data.status.toLowerCase() === 'concluído') {
        return await this.removerPendenciasPorProcesso(data.processoId);
      }
      
      // 1. Verificar se processo existe
      const processoExiste = await this.processoChecker.existeProcesso(data.processoId);
      
      if (processoExiste) {
        // 2. Se existir, cadastrar na API original
        this.logger.log(`Processo encontrado, cadastrando citação para: ${data.processoId}`);
        return await this.apiIntegration.cadastrarCitacao(data);
      } else {
        // 3. Verificar e criar pendência se necessário
        return await this.verificarECriarPendencia(data);
      }
    } catch (error) {
      this.logger.error(`Erro ao processar citação: ${error.message}`, error.stack);
      throw error;
    }
  }

  private async removerPendenciasPorProcesso(processoId: string) {
    this.logger.log(`Status "Concluído" detectado, removendo pendências para processo: ${processoId}`);
    
    const pendenciasExistentes = await this.citacoesPendentesRepo.buscarPendenciasPorProcesso(processoId);
    this.logger.debug(`Pendencias encontradas para remoção: ${pendenciasExistentes.length}`);
    
    if (pendenciasExistentes.length > 0) {
      for (const pendencia of pendenciasExistentes) {
        this.logger.debug(`Pendência encontrada: ${JSON.stringify(pendencia, null, 2)}`);
      }
      
      await this.citacoesPendentesRepo.removerPendenciasPorProcesso(processoId);
      this.logger.log(`Todas as pendências removidas para processo: ${processoId}`);
      
      return {
        message: 'Pendências removidas com sucesso',
        processoId: processoId,
        pendenciasRemovidas: pendenciasExistentes.length
      };
    } else {
      this.logger.warn(`Nenhuma pendência encontrada para remoção: ${processoId}`);
      return {
        message: 'Nenhuma pendência encontrada para remoção',
        processoId: processoId
      };
    }
  }

  private async verificarECriarPendencia(data: CitacaoDto) {
    this.logger.debug(`Verificando pendências existentes para processo: ${data.processoId}`);
    const pendenciasExistentes = await this.citacoesPendentesRepo.buscarPendenciasPorProcesso(data.processoId);
    this.logger.debug(`Pendencias encontradas: ${pendenciasExistentes.length}`);
    
    if (pendenciasExistentes.length > 0) {
      const pendenciaExistente = pendenciasExistentes[0];
      this.logger.warn(`Pendência já existe para processo: ${data.processoId}`);
      this.logger.debug(`Pendência ID: ${pendenciaExistente?.id}`);
      
      return { 
        message: 'Pendência já existe para este processo',
        pendenciaId: pendenciaExistente?.id || 'UNDEFINED',
        processoId: data.processoId
      };
    }
    
    // Criar nova pendência
    const pendenciaId = `citacao_${data.processoId}_${Date.now()}`;
    this.logger.log(`Processo não encontrado, criando nova pendência para: ${data.processoId}`);
    this.logger.debug(`Novo ID da pendência: ${pendenciaId}`);
    
    const dataRecebimento = data.dataRecebimento instanceof Date 
      ? data.dataRecebimento 
      : new Date(data.dataRecebimento);
    
    const pendenciaData = {
      id: pendenciaId,
      processoId: data.processoId,
      dataRecebimento: dataRecebimento,
      formaRecebimento: data.formaRecebimento,
      tentativas: 0,
      dataCriacao: new Date(),
      dataUltimaTentativa: new Date(),
      documentPath: data.document?.PATH || null,
      idManager: data.idManager || null
    };
    
    this.logger.debug(`Salvando pendência com dados: ${JSON.stringify(pendenciaData, null, 2)}`);
    await this.citacoesPendentesRepo.salvarPendencia(pendenciaData);
    
    this.logger.log(`Nova pendência criada com sucesso: ${pendenciaId}`);
    this.logger.debug(`A citação será processada quando o processo for criado`);
    
    return { 
      message: 'Pendência criada com sucesso',
      pendenciaId: pendenciaId,
      processoId: data.processoId
    };
  }
} 