import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CitacoesPendentesRepository } from '../repositories/citacoes-pendentes.repository';
import { VinculosPendentesRepository } from '../repositories/vinculos-pendentes.repository';
import { ProcessoCheckerService } from './processo-checker.service';
import { CitacaoProducer } from '../bullmq/citacao/citacao.producer';
import { ProcessoVinculadoProducer } from '../bullmq/processo-vinculado/processo-vinculado.producer';
import { CitacaoService } from './citacao.service';
import { ProcessoVinculadoService } from './processo-vinculado.service';

@Injectable()
export class PollingService {
  private readonly logger = new Logger(PollingService.name);

  constructor(
    private readonly citacoesPendentesRepo: CitacoesPendentesRepository,
    private readonly vinculosPendentesRepo: VinculosPendentesRepository,
    private readonly processoChecker: ProcessoCheckerService,
    private readonly citacaoProducer: CitacaoProducer,
    private readonly processoVinculadoProducer: ProcessoVinculadoProducer,
    private readonly citacaoService: CitacaoService,
    private readonly processoVinculadoService: ProcessoVinculadoService
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async reprocessarPendentes() {
    this.logger.log('Iniciando verificação de pendências', { operation: 'reprocessarPendentes' });
    
    try {
      // 1. Buscar citações pendentes
      await this.reprocessarCitacoesPendentes();
      
      // 2. Buscar vínculos pendentes
      await this.reprocessarVinculosPendentes();
      
      this.logger.log('Verificação de pendências concluída', { operation: 'reprocessarPendentes' });
    } catch (error) {
      this.logger.error(
        `Erro ao reprocessar pendências: ${error.message}`,
        error.stack,
        { operation: 'reprocessarPendentes' }
      );
    }
  }

  private async reprocessarCitacoesPendentes() {
    const citacoesPendentes = await this.citacoesPendentesRepo.buscarPendencias();
    
    this.logger.debug('Citações pendentes encontradas', {
      count: citacoesPendentes.length,
      operation: 'reprocessarCitacoesPendentes'
    });
    
    for (const pendencia of citacoesPendentes) {
      try {
        // Verificar se processo já existe
        const processoExiste = await this.processoChecker.existeProcesso(pendencia.processoId);
        
        if (processoExiste) {
          // Processar diretamente
          await this.citacaoService.handleCitacao({
            processoId: pendencia.processoId,
            dataRecebimento: pendencia.dataRecebimento,
            formaRecebimento: pendencia.formaRecebimento,
            document: pendencia.documentPath ? {
              N_PROCESSO: pendencia.processoId,
              PATH: pendencia.documentPath
            } : undefined,
            idManager: pendencia.idManager
          });
          
          // Remover pendência
          await this.citacoesPendentesRepo.removerPendencia(pendencia.id);
          
          this.logger.log('Citação pendente processada com sucesso', {
            pendenciaId: pendencia.id,
            processoId: pendencia.processoId,
            operation: 'reprocessarCitacoesPendentes'
          });
        }
      } catch (error) {
        this.logger.error(
          `Erro ao reprocessar citação: ${error.message}`,
          error.stack,
          {
            pendenciaId: pendencia.id,
            processoId: pendencia.processoId,
            operation: 'reprocessarCitacoesPendentes'
          }
        );
      }
    }
  }

  private async reprocessarVinculosPendentes() {
    const vinculosPendentes = await this.vinculosPendentesRepo.buscarPendencias();
    
    this.logger.debug('Vínculos pendentes encontrados', {
      count: vinculosPendentes.length,
      operation: 'reprocessarVinculosPendentes'
    });
    
    for (const pendencia of vinculosPendentes) {
      try {
        // Verificar se ambos os processos existem
        const [processoOriginalExiste, novoProcessoExiste] = await Promise.all([
          this.processoChecker.existeProcesso(pendencia.processoOriginalId),
          this.processoChecker.existeProcesso(pendencia.novoProcessoId)
        ]);
        
        if (processoOriginalExiste && novoProcessoExiste) {
          // Processar diretamente
          await this.processoVinculadoService.handleProcessoVinculado({
            processoOriginalId: pendencia.processoOriginalId,
            novoProcessoId: pendencia.novoProcessoId,
            dataVinculacao: new Date(),
            status: 'PENDENTE'
          });
          
          // Remover pendência
          await this.vinculosPendentesRepo.removerPendencia(pendencia.id);
          
          this.logger.log('Vínculo pendente processado com sucesso', {
            pendenciaId: pendencia.id,
            processoOriginalId: pendencia.processoOriginalId,
            novoProcessoId: pendencia.novoProcessoId,
            operation: 'reprocessarVinculosPendentes'
          });
        } else {
          this.logger.debug('Vínculo ainda pendente', {
            pendenciaId: pendencia.id,
            processoOriginalId: pendencia.processoOriginalId,
            novoProcessoId: pendencia.novoProcessoId,
            processoOriginalExiste,
            novoProcessoExiste,
            operation: 'reprocessarVinculosPendentes'
          });
        }
      } catch (error) {
        this.logger.error(
          `Erro ao reprocessar vínculo: ${error.message}`,
          error.stack,
          {
            pendenciaId: pendencia.id,
            processoOriginalId: pendencia.processoOriginalId,
            novoProcessoId: pendencia.novoProcessoId,
            operation: 'reprocessarVinculosPendentes'
          }
        );
      }
    }
  }
} 