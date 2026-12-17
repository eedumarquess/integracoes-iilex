import { Injectable, Logger } from '@nestjs/common';
import { ProcessoVinculadoDto } from '../common/dtos/processo-vinculado.dto';
import { ApiIntegrationService } from './api-integration.service';
import { ProcessoCheckerService } from './processo-checker.service';
import { VinculosPendentesRepository } from '../repositories/vinculos-pendentes.repository';

@Injectable()
export class ProcessoVinculadoService {
  private readonly logger = new Logger(ProcessoVinculadoService.name);

  constructor(
    private readonly apiIntegration: ApiIntegrationService,
    private readonly processoChecker: ProcessoCheckerService,
    private readonly vinculosPendentesRepo: VinculosPendentesRepository
  ) {}

  async handleProcessoVinculado(data: ProcessoVinculadoDto) {
    try {
      this.logger.debug('Processando vínculo entre processos', {
        processoOriginalId: data.processoOriginalId,
        novoProcessoId: data.novoProcessoId,
        status: data.status,
        operation: 'handleProcessoVinculado'
      });
      
      // Verificar se é uma remoção de pendência (status "Concluído")
      if (data.status && data.status.toLowerCase() === 'concluído') {
        return await this.removerPendenciasPorProcesso(data.processoOriginalId);
      }
      
      // 1. Verificar se ambos os processos existem
      const [processoOriginalExiste, novoProcessoExiste] = await Promise.all([
        this.processoChecker.existeProcesso(data.processoOriginalId),
        this.processoChecker.existeProcesso(data.novoProcessoId)
      ]);
      
      if (processoOriginalExiste && novoProcessoExiste) {
        // 2. Se ambos existirem, cadastrar na API original
        this.logger.log('Ambos os processos existem, cadastrando vínculo', {
          processoOriginalId: data.processoOriginalId,
          novoProcessoId: data.novoProcessoId,
          operation: 'handleProcessoVinculado'
        });
        return await this.apiIntegration.cadastrarProcessoVinculado(data);
      } else {
        // 3. Verificar e criar pendência se necessário
        return await this.verificarECriarPendencia(data, processoOriginalExiste, novoProcessoExiste);
      }
    } catch (error) {
      this.logger.error(
        `Erro ao processar processo vinculado: ${error.message}`,
        error.stack,
        {
          processoOriginalId: data.processoOriginalId,
          novoProcessoId: data.novoProcessoId,
          operation: 'handleProcessoVinculado'
        }
      );
      throw error;
    }
  }

  private async verificarECriarPendencia(data: ProcessoVinculadoDto, processoOriginalExiste: boolean, novoProcessoExiste: boolean) {
    this.logger.debug('Verificando pendências existentes', {
      processoOriginalId: data.processoOriginalId,
      operation: 'verificarECriarPendencia'
    });
    const pendenciasExistentes = await this.vinculosPendentesRepo.buscarPendenciasPorProcessoOriginal(data.processoOriginalId);
    
    // Filtrar pendências que também têm o mesmo novo processo
    const pendenciaExistente = pendenciasExistentes.find(p => p.novoProcessoId === data.novoProcessoId);
    
    if (pendenciaExistente) {
      this.logger.warn('Pendência já existe para vínculo', {
        processoOriginalId: data.processoOriginalId,
        novoProcessoId: data.novoProcessoId,
        pendenciaId: pendenciaExistente.id,
        operation: 'verificarECriarPendencia'
      });
      
      return { 
        message: 'Pendência já existe para este vínculo',
        pendenciaId: pendenciaExistente.id 
      };
    }
    
    // Criar nova pendência
    const pendenciaId = `vinculo_${data.processoOriginalId}_${Date.now()}`;
    
    this.logger.log('Criando nova pendência de vínculo', {
      processoOriginalId: data.processoOriginalId,
      novoProcessoId: data.novoProcessoId,
      processoOriginalExiste,
      novoProcessoExiste,
      pendenciaId,
      operation: 'verificarECriarPendencia'
    });
    
    const pendenciaData = {
      id: pendenciaId,
      processoOriginalId: data.processoOriginalId,
      novoProcessoId: data.novoProcessoId,
      tentativas: 0,
      dataCriacao: new Date(),
      dataUltimaTentativa: new Date()
    };
    
    this.logger.debug('Salvando pendência', {
      pendenciaId,
      processoOriginalId: data.processoOriginalId,
      novoProcessoId: data.novoProcessoId,
      operation: 'verificarECriarPendencia'
    });
    await this.vinculosPendentesRepo.salvarPendencia(pendenciaData);
    
    this.logger.log('Nova pendência de vínculo criada com sucesso', {
      pendenciaId,
      processoOriginalId: data.processoOriginalId,
      novoProcessoId: data.novoProcessoId,
      operation: 'verificarECriarPendencia'
    });
    
    return { 
      message: 'Pendência de vínculo criada com sucesso',
      pendenciaId: pendenciaId,
      processoOriginalId: data.processoOriginalId,
      novoProcessoId: data.novoProcessoId
    };
  }

  private async removerPendenciasPorProcesso(processoOriginalId: string) {
    this.logger.log('Status "Concluído" detectado, removendo pendências', {
      processoOriginalId,
      operation: 'removerPendenciasPorProcesso'
    });
    
    const pendenciasExistentes = await this.vinculosPendentesRepo.buscarPendenciasPorProcessoOriginal(processoOriginalId);
    this.logger.debug('Pendências encontradas para remoção', {
      processoOriginalId,
      count: pendenciasExistentes.length,
      operation: 'removerPendenciasPorProcesso'
    });
    
    if (pendenciasExistentes.length > 0) {
      for (const pendencia of pendenciasExistentes) {
        this.logger.debug('Pendência encontrada', {
          pendenciaId: pendencia.id,
          processoOriginalId: pendencia.processoOriginalId,
          novoProcessoId: pendencia.novoProcessoId,
          operation: 'removerPendenciasPorProcesso'
        });
      }
      
      await this.vinculosPendentesRepo.removerPendenciasPorProcessoOriginal(processoOriginalId);
      this.logger.log('Todas as pendências removidas', {
        processoOriginalId,
        count: pendenciasExistentes.length,
        operation: 'removerPendenciasPorProcesso'
      });
      
      return {
        message: 'Pendências removidas com sucesso',
        processoOriginalId: processoOriginalId,
        pendenciasRemovidas: pendenciasExistentes.length
      };
    } else {
      this.logger.warn('Nenhuma pendência encontrada para remoção', {
        processoOriginalId,
        operation: 'removerPendenciasPorProcesso'
      });
      return {
        message: 'Nenhuma pendência encontrada para remoção',
        processoOriginalId: processoOriginalId
      };
    }
  }
} 