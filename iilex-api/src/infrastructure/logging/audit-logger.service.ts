import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLogEntity } from '../persistence/entities/audit-log.entity';
import * as crypto from 'crypto';

/**
 * Serviço para logs de auditoria com dados sensíveis criptografados
 * Retenção: 5 anos (conforme LGPD)
 */
@Injectable()
export class AuditLoggerService {
  private readonly encryptionKey: string;
  private readonly algorithm = 'aes-256-cbc';

  constructor(
    @InjectRepository(AuditLogEntity)
    private readonly auditRepository: Repository<AuditLogEntity>,
  ) {
    // Chave de criptografia deve vir de variável de ambiente
    this.encryptionKey =
      process.env.AUDIT_ENCRYPTION_KEY || this.generateDefaultKey();

    if (!process.env.AUDIT_ENCRYPTION_KEY) {
      console.warn(
        '⚠️  AUDIT_ENCRYPTION_KEY não configurada. Usando chave padrão (NÃO RECOMENDADO EM PRODUÇÃO)',
      );
    }
  }

  /**
   * Gera uma chave padrão (apenas para desenvolvimento)
   */
  private generateDefaultKey(): string {
    return crypto
      .createHash('sha256')
      .update('default-audit-key-change-in-production')
      .digest('hex')
      .substring(0, 32);
  }

  /**
   * Criptografa dados sensíveis
   */
  private encrypt(data: string): string {
    try {
      const iv = crypto.randomBytes(16);
      const cipher = crypto.createCipheriv(
        this.algorithm,
        Buffer.from(this.encryptionKey),
        iv,
      );

      let encrypted = cipher.update(data, 'utf8', 'hex');
      encrypted += cipher.final('hex');

      return iv.toString('hex') + ':' + encrypted;
    } catch (error) {
      console.error('Erro ao criptografar dados de auditoria:', error);
      return '[ENCRYPTION_ERROR]';
    }
  }

  /**
   * Descriptografa dados sensíveis (apenas para auditoria autorizada)
   */
  decrypt(encryptedData: string): string {
    try {
      const parts = encryptedData.split(':');
      const iv = Buffer.from(parts[0], 'hex');
      const encrypted = parts[1];

      const decipher = crypto.createDecipheriv(
        this.algorithm,
        Buffer.from(this.encryptionKey),
        iv,
      );

      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      return decrypted;
    } catch (error) {
      console.error('Erro ao descriptografar dados de auditoria:', error);
      return '[DECRYPTION_ERROR]';
    }
  }

  /**
   * Registra ação crítica com dados completos criptografados
   */
  async logCriticalAction(params: {
    operacao: string;
    usuarioId?: string;
    ipAddress?: string;
    mensagem: string;
    dadosSensiveis?: any;
    npu?: string;
    idExterno?: string;
    resultado?: 'success' | 'failed' | 'pending';
    modulo?: string;
    stackTrace?: string;
  }): Promise<void> {
    try {
      const auditLog = this.auditRepository.create();

      auditLog.levelLog = 'AUDIT';
      auditLog.modulo = params.modulo || 'System';
      auditLog.operacao = params.operacao;
      auditLog.usuarioId = params.usuarioId || null;
      auditLog.ipAddress = params.ipAddress || null;
      auditLog.mensagem = params.mensagem;
      auditLog.npu = params.npu || null;
      auditLog.idExterno = params.idExterno || null;
      auditLog.acaoCritica = params.operacao;
      auditLog.resultado = params.resultado || null;
      auditLog.stackTrace = params.stackTrace || null;

      // Criptografar dados sensíveis
      if (params.dadosSensiveis) {
        const dadosJson = JSON.stringify(params.dadosSensiveis);
        auditLog.dadosCriptografados = this.encrypt(dadosJson);
      }

      // Definir data de retenção (5 anos)
      const retentionDate = new Date();
      retentionDate.setFullYear(retentionDate.getFullYear() + 5);
      auditLog.retentionUntil = retentionDate;

      await this.auditRepository.save(auditLog);
    } catch (error) {
      // Falha silenciosa para não impactar operação principal
      console.error('Erro ao salvar log de auditoria:', error);
    }
  }

  /**
   * Busca logs de auditoria (apenas para usuários autorizados)
   */
  async findAuditLogs(filters: {
    operacao?: string;
    usuarioId?: string;
    npu?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  }): Promise<AuditLogEntity[]> {
    const query = this.auditRepository.createQueryBuilder('audit');

    if (filters.operacao) {
      query.andWhere('audit.operacao = :operacao', {
        operacao: filters.operacao,
      });
    }

    if (filters.usuarioId) {
      query.andWhere('audit.usuarioId = :usuarioId', {
        usuarioId: filters.usuarioId,
      });
    }

    if (filters.npu) {
      query.andWhere('audit.npu = :npu', { npu: filters.npu });
    }

    if (filters.startDate) {
      query.andWhere('audit.timestamp >= :startDate', {
        startDate: filters.startDate,
      });
    }

    if (filters.endDate) {
      query.andWhere('audit.timestamp <= :endDate', {
        endDate: filters.endDate,
      });
    }

    query.orderBy('audit.timestamp', 'DESC');
    query.limit(filters.limit || 100);

    return await query.getMany();
  }
}
