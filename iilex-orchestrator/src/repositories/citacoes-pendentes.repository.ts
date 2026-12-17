import { Injectable, Inject, Logger } from '@nestjs/common';
import { CitacaoPendente } from '../common/interfaces/citacao.interface';
import * as oracledb from 'oracledb';

@Injectable()
export class CitacoesPendentesRepository {
  private readonly logger = new Logger(CitacoesPendentesRepository.name);

  constructor(
    @Inject('ORACLE_CONNECTION') private readonly connection: oracledb.Connection,
  ) {}

  async salvarPendencia(data: Partial<CitacaoPendente>): Promise<void> {
    const query = `
      INSERT INTO acme_citacoes_pendentes (
        id, processo_id, data_recebimento, forma_recebimento, 
        tentativas, data_criacao, data_ultima_tentativa,
        document_path, id_manager
      ) VALUES (
        :id, :processoId, :dataRecebimento, :formaRecebimento,
        :tentativas, SYSDATE, SYSDATE,
        :documentPath, :idManager
      )
    `;

    const bindVars = {
      id: data.id,
      processoId: data.processoId,
      dataRecebimento: data.dataRecebimento,
      formaRecebimento: data.formaRecebimento,
      tentativas: data.tentativas || 0,
      documentPath: data.documentPath || null,
      idManager: data.idManager || null,
    };

    this.logger.debug('Salvando pendência de citação', { 
      pendenciaId: data.id, 
      processoId: data.processoId,
      formaRecebimento: data.formaRecebimento,
      operation: 'salvarPendencia'
    });

    try {
      await this.connection.execute(query, bindVars);
      await this.connection.commit();
      this.logger.log('Pendência de citação salva com sucesso', { 
        pendenciaId: data.id, 
        processoId: data.processoId,
        operation: 'salvarPendencia'
      });
    } catch (error) {
      await this.connection.rollback();
      this.logger.error(
        `Erro ao salvar pendência de citação: ${error.message}`,
        error.stack,
        { 
          pendenciaId: data.id, 
          processoId: data.processoId,
          operation: 'salvarPendencia'
        }
      );
      throw error;
    }
  }

  async buscarPendencias(): Promise<CitacaoPendente[]> {
    const query = `
      SELECT 
        id,
        processo_id as "processoId",
        data_recebimento as "dataRecebimento",
        forma_recebimento as "formaRecebimento",
        tentativas,
        data_criacao as "dataCriacao",
        data_ultima_tentativa as "dataUltimaTentativa",
        document_path as "documentPath",
        id_manager as "idManager"
      FROM acme_citacoes_pendentes
      ORDER BY data_criacao DESC
    `;

    this.logger.debug('Buscando todas as pendências de citação', { operation: 'buscarPendencias' });

    try {
      const result = await this.connection.execute(query, {}, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      this.logger.log('Pendências de citação recuperadas', { 
        count: result.rows?.length || 0,
        operation: 'buscarPendencias'
      });
      return result.rows as CitacaoPendente[];
    } catch (error) {
      this.logger.error(
        `Erro ao buscar pendências de citação: ${error.message}`,
        error.stack,
        { operation: 'buscarPendencias' }
      );
      throw error;
    }
  }

  async buscarPendenciaPorId(id: string): Promise<CitacaoPendente | null> {
    const query = `
      SELECT 
        id,
        processo_id as "processoId",
        data_recebimento as "dataRecebimento",
        forma_recebimento as "formaRecebimento",
        tentativas,
        data_criacao as "dataCriacao",
        data_ultima_tentativa as "dataUltimaTentativa"
      FROM acme_citacoes_pendentes
      WHERE id = :id
    `;

    this.logger.debug('Buscando pendência de citação por ID', { 
      pendenciaId: id,
      operation: 'buscarPendenciaPorId'
    });

    try {
      const result = await this.connection.execute(query, { id }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      const found = result.rows && result.rows.length > 0;
      
      if (found) {
        this.logger.debug('Pendência de citação encontrada', { 
          pendenciaId: id,
          operation: 'buscarPendenciaPorId'
        });
      } else {
        this.logger.debug('Pendência de citação não encontrada', { 
          pendenciaId: id,
          operation: 'buscarPendenciaPorId'
        });
      }
      
      return found ? result.rows[0] as CitacaoPendente : null;
    } catch (error) {
      this.logger.error(
        `Erro ao buscar pendência de citação por ID: ${error.message}`,
        error.stack,
        { pendenciaId: id, operation: 'buscarPendenciaPorId' }
      );
      throw error;
    }
  }

  async buscarPendenciasPorProcesso(processoId: string): Promise<CitacaoPendente[]> {
    const query = `
      SELECT 
        id,
        processo_id as "processoId",
        data_recebimento as "dataRecebimento",
        forma_recebimento as "formaRecebimento",
        tentativas,
        data_criacao as "dataCriacao",
        data_ultima_tentativa as "dataUltimaTentativa"
      FROM acme_citacoes_pendentes
      WHERE processo_id = :processoId
      ORDER BY data_criacao DESC
    `;

    this.logger.debug('Buscando pendências de citação por processo', { 
      processoId,
      operation: 'buscarPendenciasPorProcesso'
    });

    try {
      const result = await this.connection.execute(query, { processoId }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
      const count = result.rows?.length || 0;
      
      this.logger.log('Pendências de citação por processo recuperadas', { 
        processoId,
        count,
        operation: 'buscarPendenciasPorProcesso'
      });
      
      if (count > 0) {
        this.logger.debug('Primeira pendência encontrada', { 
          processoId,
          pendenciaId: result.rows[0]['id'],
          operation: 'buscarPendenciasPorProcesso'
        });
      }
      
      return result.rows as CitacaoPendente[];
    } catch (error) {
      this.logger.error(
        `Erro ao buscar pendências de citação por processo: ${error.message}`,
        error.stack,
        { processoId, operation: 'buscarPendenciasPorProcesso' }
      );
      throw error;
    }
  }

  async atualizarTentativa(id: string, tentativas: number): Promise<void> {
    const query = `
      UPDATE acme_citacoes_pendentes
      SET tentativas = :tentativas, data_ultima_tentativa = SYSDATE
      WHERE id = :id
    `;

    this.logger.debug('Atualizando tentativa de pendência de citação', { 
      pendenciaId: id,
      tentativas,
      operation: 'atualizarTentativa'
    });

    try {
      await this.connection.execute(query, { id, tentativas });
      await this.connection.commit();
      this.logger.log('Tentativa de pendência de citação atualizada', { 
        pendenciaId: id,
        tentativas,
        operation: 'atualizarTentativa'
      });
    } catch (error) {
      await this.connection.rollback();
      this.logger.error(
        `Erro ao atualizar tentativa de pendência de citação: ${error.message}`,
        error.stack,
        { pendenciaId: id, tentativas, operation: 'atualizarTentativa' }
      );
      throw error;
    }
  }

  async removerPendencia(id: string): Promise<void> {
    const query = `
      DELETE FROM acme_citacoes_pendentes
      WHERE id = :id
    `;

    this.logger.debug('Removendo pendência de citação', { 
      pendenciaId: id,
      operation: 'removerPendencia'
    });

    try {
      await this.connection.execute(query, { id });
      await this.connection.commit();
      this.logger.log('Pendência de citação removida', { 
        pendenciaId: id,
        operation: 'removerPendencia'
      });
    } catch (error) {
      await this.connection.rollback();
      this.logger.error(
        `Erro ao remover pendência de citação: ${error.message}`,
        error.stack,
        { pendenciaId: id, operation: 'removerPendencia' }
      );
      throw error;
    }
  }

  async removerPendenciasPorProcesso(processoId: string): Promise<void> {
    const query = `
      DELETE FROM acme_citacoes_pendentes
      WHERE processo_id = :processoId
    `;

    this.logger.debug('Removendo pendências de citação por processo', { 
      processoId,
      operation: 'removerPendenciasPorProcesso'
    });

    try {
      await this.connection.execute(query, { processoId });
      await this.connection.commit();
      this.logger.log('Pendências de citação removidas por processo', { 
        processoId,
        operation: 'removerPendenciasPorProcesso'
      });
    } catch (error) {
      await this.connection.rollback();
      this.logger.error(
        `Erro ao remover pendências de citação por processo: ${error.message}`,
        error.stack,
        { processoId, operation: 'removerPendenciasPorProcesso' }
      );
      throw error;
    }
  }

  async contarPendencias(): Promise<number> {
    const query = `
      SELECT COUNT(*) as total
      FROM acme_citacoes_pendentes
    `;

    this.logger.debug('Contando pendências de citação', { operation: 'contarPendencias' });

    try {
      const result = await this.connection.execute(query);
      const count = result.rows && result.rows.length > 0 ? Number(result.rows[0][0]) : 0;
      this.logger.log('Pendências de citação contadas', { 
        count,
        operation: 'contarPendencias'
      });
      return count;
    } catch (error) {
      this.logger.error(
        `Erro ao contar pendências de citação: ${error.message}`,
        error.stack,
        { operation: 'contarPendencias' }
      );
      throw error;
    }
  }
} 