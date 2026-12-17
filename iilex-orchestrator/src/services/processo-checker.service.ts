import { Injectable, Logger } from '@nestjs/common';
import { IilexService } from './iilex.service';

@Injectable()
export class ProcessoCheckerService {
  private readonly logger = new Logger(ProcessoCheckerService.name);

  constructor(
    private readonly iilexService: IilexService,
  ) {}

  async existeProcesso(processoId: string): Promise<boolean> {
    try {
      const existe = await this.iilexService.verificarProcessoExistente(processoId);
      this.logger.debug('Verificação de existência de processo', {
        processoId,
        existe,
        operation: 'existeProcesso'
      });
      return existe;
    } catch (error) {
      this.logger.error(
        `Erro ao verificar existência do processo: ${error.message}`,
        error.stack,
        {
          processoId,
          operation: 'existeProcesso'
        }
      );
      return false;
    }
  }

  async buscarProcesso(processoId: string): Promise<any | null> {
    try {
      const processo = await this.iilexService.buscarProcesso(processoId);
      this.logger.debug('Processo buscado', {
        processoId,
        encontrado: !!processo,
        operation: 'buscarProcesso'
      });
      return processo;
    } catch (error) {
      this.logger.error(
        `Erro ao buscar processo: ${error.message}`,
        error.stack,
        {
          processoId,
          operation: 'buscarProcesso'
        }
      );
      return null;
    }
  }

  async buscarProcessosPorLista(processoIds: string[]): Promise<Map<string, boolean>> {
    try {
      this.logger.debug('Buscando múltiplos processos', {
        count: processoIds.length,
        operation: 'buscarProcessosPorLista'
      });
      const resultado = await this.iilexService.verificarMultiplosProcessos(processoIds);
      this.logger.debug('Múltiplos processos verificados', {
        count: processoIds.length,
        operation: 'buscarProcessosPorLista'
      });
      return resultado;
    } catch (error) {
      this.logger.error(
        `Erro ao buscar múltiplos processos: ${error.message}`,
        error.stack,
        {
          count: processoIds.length,
          operation: 'buscarProcessosPorLista'
        }
      );
      // Retorna mapa com todos os processos como false em caso de erro
      const resultado = new Map<string, boolean>();
      processoIds.forEach(processoId => {
        resultado.set(processoId, false);
      });
      return resultado;
    }
  }

  async contarProcessosExistentes(processoIds: string[]): Promise<number> {
    try {
      const resultados = await this.iilexService.verificarMultiplosProcessos(processoIds);
      let contador = 0;
      for (const existe of resultados.values()) {
        if (existe) contador++;
      }
      this.logger.debug('Processos existentes contados', {
        total: processoIds.length,
        existentes: contador,
        operation: 'contarProcessosExistentes'
      });
      return contador;
    } catch (error) {
      this.logger.error(
        `Erro ao contar processos existentes: ${error.message}`,
        error.stack,
        {
          count: processoIds.length,
          operation: 'contarProcessosExistentes'
        }
      );
      return 0;
    }
  }
} 