import { Injectable, Inject, Logger } from '@nestjs/common';
import { VinculoPendente } from '../common/interfaces/processo.interface';
import * as oracledb from 'oracledb';

@Injectable()
export class VinculosPendentesRepository {
  private readonly logger = new Logger(VinculosPendentesRepository.name);

  constructor(
    @Inject('ORACLE_CONNECTION') private readonly connection: oracledb.Connection,
  ) {}

  async salvarPendencia(data: Partial<VinculoPendente>): Promise<void> {
    const query = `
      INSERT INTO acme_vinculos_pendentes (
        id, processo_original_id, novo_processo_id, 
        tentativas, data_criacao, data_ultima_tentativa
      ) VALUES (
        :id, :processoOriginalId, :novoProcessoId,
        :tentativas, SYSDATE, SYSDATE
      )
    `;

    const bindVars = {
      id: data.id,
      processoOriginalId: data.processoOriginalId,
      novoProcessoId: data.novoProcessoId,
      tentativas: data.tentativas || 0,
    };

    this.logger.debug('Salvando pendência de vínculo', { 
      pendenciaId: data.id,
      processoOriginalId: data.processoOriginalId,
      novoProcessoId: data.novoProcessoId,
      operation: 'salvarPendencia'
    });

    try {
      await this.connection.execute(query, bindVars);
      await this.connection.commit();
      this.logger.log('Pendência de vínculo salva com sucesso', { 
        pendenciaId: data.id,
        processoOriginalId: data.processoOriginalId,
        novoProcessoId: data.novoProcessoId,
        operation: 'salvarPendencia'
      });
    } catch (error) {
      await this.connection.rollback();
      this.logger.error(
        `Erro ao salvar pendência de vínculo: ${error.message}`,
        error.stack,
        { 
          pendenciaId: data.id,
          processoOriginalId: data.processoOriginalId,
          novoProcessoId: data.novoProcessoId,
          operation: 'salvarPendencia'
        }
      );
      throw error;
    }
  }

  async buscarPendencias(): Promise<VinculoPendente[]> {
    const query = `
      SELECT 
        id,
        processo_original_id as "processoOriginalId",
        novo_processo_id as "novoProcessoId",
        tentativas,
        data_criacao as "dataCriacao",
        data_ultima_tentativa as "dataUltimaTentativa"
      FROM acme_vinculos_pendentes
      ORDER BY data_criacao DESC
    `;

    this.logger.debug('Buscando todas as pendências de vínculo', { operation: 'buscarPendencias' });

    try {
      const result = await this.connection.execute(query, {}, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      this.logger.log('Pendências de vínculo recuperadas', { 
        count: result.rows?.length || 0,
        operation: 'buscarPendencias'
      });
      return result.rows as VinculoPendente[];
    } catch (error) {
      this.logger.error(
        `Erro ao buscar pendências de vínculo: ${error.message}`,
        error.stack,
        { operation: 'buscarPendencias' }
      );
      throw error;
    }
  }

  async buscarPendenciaPorId(id: string): Promise<VinculoPendente | null> {
    const query = `
      SELECT 
        id,
        processo_original_id as "processoOriginalId",
        novo_processo_id as "novoProcessoId",
        tentativas,
        data_criacao as "dataCriacao",
        data_ultima_tentativa as "dataUltimaTentativa"
      FROM acme_vinculos_pendentes
      WHERE id = :id
    `;

    this.logger.debug('Buscando pendência de vínculo por ID', { 
      pendenciaId: id,
      operation: 'buscarPendenciaPorId'
    });

    try {
      const result = await this.connection.execute(query, { id }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      const found = result.rows && result.rows.length > 0;
      
      if (found) {
        this.logger.debug('Pendência de vínculo encontrada', { 
          pendenciaId: id,
          operation: 'buscarPendenciaPorId'
        });
      } else {
        this.logger.debug('Pendência de vínculo não encontrada', { 
          pendenciaId: id,
          operation: 'buscarPendenciaPorId'
        });
      }
      
      return found ? result.rows[0] as VinculoPendente : null;
    } catch (error) {
      this.logger.error(
        `Erro ao buscar pendência de vínculo por ID: ${error.message}`,
        error.stack,
        { pendenciaId: id, operation: 'buscarPendenciaPorId' }
      );
      throw error;
    }
  }

  async buscarPendenciasPorProcessoOriginal(processoOriginalId: string): Promise<VinculoPendente[]> {
    const query = `
      SELECT 
        id,
        processo_original_id as "processoOriginalId",
        novo_processo_id as "novoProcessoId",
        tentativas,
        data_criacao as "dataCriacao",
        data_ultima_tentativa as "dataUltimaTentativa"
      FROM acme_vinculos_pendentes
      WHERE processo_original_id = :processoOriginalId
      ORDER BY data_criacao DESC
    `;

    this.logger.debug('Buscando pendências de vínculo por processo original', { 
      processoOriginalId,
      operation: 'buscarPendenciasPorProcessoOriginal'
    });

    try {
      const result = await this.connection.execute(query, { processoOriginalId }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      this.logger.log('Pendências de vínculo por processo original recuperadas', { 
        processoOriginalId,
        count: result.rows?.length || 0,
        operation: 'buscarPendenciasPorProcessoOriginal'
      });
      return result.rows as VinculoPendente[];
    } catch (error) {
      this.logger.error(
        `Erro ao buscar pendências de vínculo por processo original: ${error.message}`,
        error.stack,
        { processoOriginalId, operation: 'buscarPendenciasPorProcessoOriginal' }
      );
      throw error;
    }
  }

  async buscarPendenciasPorNovoProcesso(novoProcessoId: string): Promise<VinculoPendente[]> {
    const query = `
      SELECT 
        id,
        processo_original_id as "processoOriginalId",
        novo_processo_id as "novoProcessoId",
        tentativas,
        data_criacao as "dataCriacao",
        data_ultima_tentativa as "dataUltimaTentativa"
      FROM acme_vinculos_pendentes
      WHERE novo_processo_id = :novoProcessoId
      ORDER BY data_criacao DESC
    `;

    this.logger.debug('Buscando pendências de vínculo por novo processo', { 
      novoProcessoId,
      operation: 'buscarPendenciasPorNovoProcesso'
    });

    try {
      const result = await this.connection.execute(query, { novoProcessoId }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      this.logger.log('Pendências de vínculo por novo processo recuperadas', { 
        novoProcessoId,
        count: result.rows?.length || 0,
        operation: 'buscarPendenciasPorNovoProcesso'
      });
      return result.rows as VinculoPendente[];
    } catch (error) {
      this.logger.error(
        `Erro ao buscar pendências de vínculo por novo processo: ${error.message}`,
        error.stack,
        { novoProcessoId, operation: 'buscarPendenciasPorNovoProcesso' }
      );
      throw error;
    }
  }

  async atualizarTentativa(id: string, tentativas: number): Promise<void> {
    const query = `
      UPDATE acme_vinculos_pendentes
      SET tentativas = :tentativas, data_ultima_tentativa = SYSDATE
      WHERE id = :id
    `;

    this.logger.debug('Atualizando tentativa de pendência de vínculo', { 
      pendenciaId: id,
      tentativas,
      operation: 'atualizarTentativa'
    });

    try {
      await this.connection.execute(query, { id, tentativas });
      await this.connection.commit();
      this.logger.log('Tentativa de pendência de vínculo atualizada', { 
        pendenciaId: id,
        tentativas,
        operation: 'atualizarTentativa'
      });
    } catch (error) {
      await this.connection.rollback();
      this.logger.error(
        `Erro ao atualizar tentativa de pendência de vínculo: ${error.message}`,
        error.stack,
        { pendenciaId: id, tentativas, operation: 'atualizarTentativa' }
      );
      throw error;
    }
  }

  async removerPendencia(id: string): Promise<void> {
    const query = `
      DELETE FROM acme_vinculos_pendentes
      WHERE id = :id
    `;

    this.logger.debug('Removendo pendência de vínculo', { 
      pendenciaId: id,
      operation: 'removerPendencia'
    });

    try {
      await this.connection.execute(query, { id });
      await this.connection.commit();
      this.logger.log('Pendência de vínculo removida', { 
        pendenciaId: id,
        operation: 'removerPendencia'
      });
    } catch (error) {
      await this.connection.rollback();
      this.logger.error(
        `Erro ao remover pendência de vínculo: ${error.message}`,
        error.stack,
        { pendenciaId: id, operation: 'removerPendencia' }
      );
      throw error;
    }
  }

  async removerPendenciasPorProcessoOriginal(processoOriginalId: string): Promise<void> {
    const query = `
      DELETE FROM acme_vinculos_pendentes
      WHERE processo_original_id = :processoOriginalId
    `;

    this.logger.debug('Removendo pendências de vínculo por processo original', { 
      processoOriginalId,
      operation: 'removerPendenciasPorProcessoOriginal'
    });

    try {
      await this.connection.execute(query, { processoOriginalId });
      await this.connection.commit();
      this.logger.log('Pendências de vínculo removidas por processo original', { 
        processoOriginalId,
        operation: 'removerPendenciasPorProcessoOriginal'
      });
    } catch (error) {
      await this.connection.rollback();
      this.logger.error(
        `Erro ao remover pendências de vínculo por processo original: ${error.message}`,
        error.stack,
        { processoOriginalId, operation: 'removerPendenciasPorProcessoOriginal' }
      );
      throw error;
    }
  }

  async removerPendenciasPorNovoProcesso(novoProcessoId: string): Promise<void> {
    const query = `
      DELETE FROM acme_vinculos_pendentes
      WHERE novo_processo_id = :novoProcessoId
    `;

    this.logger.debug('Removendo pendências de vínculo por novo processo', { 
      novoProcessoId,
      operation: 'removerPendenciasPorNovoProcesso'
    });

    try {
      await this.connection.execute(query, { novoProcessoId });
      await this.connection.commit();
      this.logger.log('Pendências de vínculo removidas por novo processo', { 
        novoProcessoId,
        operation: 'removerPendenciasPorNovoProcesso'
      });
    } catch (error) {
      await this.connection.rollback();
      this.logger.error(
        `Erro ao remover pendências de vínculo por novo processo: ${error.message}`,
        error.stack,
        { novoProcessoId, operation: 'removerPendenciasPorNovoProcesso' }
      );
      throw error;
    }
  }

  async contarPendencias(): Promise<number> {
    const query = `
      SELECT COUNT(*) as total
      FROM acme_vinculos_pendentes
    `;

    this.logger.debug('Contando pendências de vínculo', { operation: 'contarPendencias' });

    try {
      const result = await this.connection.execute(query);
      const count = result.rows && result.rows.length > 0 ? Number(result.rows[0][0]) : 0;
      this.logger.log('Pendências de vínculo contadas', { 
        count,
        operation: 'contarPendencias'
      });
      return count;
    } catch (error) {
      this.logger.error(
        `Erro ao contar pendências de vínculo: ${error.message}`,
        error.stack,
        { operation: 'contarPendencias' }
      );
      throw error;
    }
  }

  async verificarVinculoExistente(processoOriginalId: string, novoProcessoId: string): Promise<VinculoPendente | null> {
    const query = `
      SELECT 
        id,
        processo_original_id as "processoOriginalId",
        novo_processo_id as "novoProcessoId",
        tentativas,
        data_criacao as "dataCriacao",
        data_ultima_tentativa as "dataUltimaTentativa"
      FROM acme_vinculos_pendentes
      WHERE processo_original_id = :processoOriginalId 
        AND novo_processo_id = :novoProcessoId
    `;

    this.logger.debug('Verificando vínculo existente', { 
      processoOriginalId,
      novoProcessoId,
      operation: 'verificarVinculoExistente'
    });

    try {
      const result = await this.connection.execute(
        query, 
        { processoOriginalId, novoProcessoId }, 
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
      const found = result.rows && result.rows.length > 0;
      
      if (found) {
        this.logger.log('Vínculo existente encontrado', { 
          processoOriginalId,
          novoProcessoId,
          pendenciaId: result.rows[0]['id'],
          operation: 'verificarVinculoExistente'
        });
      } else {
        this.logger.debug('Vínculo não existe', { 
          processoOriginalId,
          novoProcessoId,
          operation: 'verificarVinculoExistente'
        });
      }
      
      return found ? result.rows[0] as VinculoPendente : null;
    } catch (error) {
      this.logger.error(
        `Erro ao verificar vínculo existente: ${error.message}`,
        error.stack,
        { processoOriginalId, novoProcessoId, operation: 'verificarVinculoExistente' }
      );
      throw error;
    }
  }
} 