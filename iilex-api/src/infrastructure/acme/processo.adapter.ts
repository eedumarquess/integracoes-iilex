import { BadRequestException } from '@nestjs/common';
import { formatarNPU } from '../shared/format-document-number';
import { formatDateToSQL } from '../shared/format-string';
import {
  ProcessoApiData,
  ProcessoJudicial,
} from '../../domain/processo/processo.interface';
import * as dotenv from 'dotenv';

dotenv.config();

export class ProcessoAdapter {
  static getUsuarioCadastroPorAmbiente(): string {
    return process.env.NODE_ENV === 'production' ? '51' : '41';
  }

  static isPrincipalProcesso(proc: ProcessoJudicial): boolean {
    const texto =
      `${proc.TIPORITOACAO} ${proc.CLASSE_PROCESSO} ${proc.TIPO_DOCUMENTO}`.toLowerCase();

    const tiposExclusao = [
      'agravo',
      'cumprimento de sentença',
      'carta precatória',
    ];

    return !tiposExclusao.some((tipo) => texto.includes(tipo));
  }

  static getDescricaoHistorico(proc: ProcessoJudicial): string {
    if (
      proc.TIPORITOACAO == 'AGRAVO' ||
      proc.TIPORITOACAO == 'CARTA PRECATÓRIA' ||
      proc.TIPORITOACAO == 'EMBARGO'
    ) {
      throw new BadRequestException('Processo não é inicial.');
    }

    return `Petição Inicial – processo nº ${formatarNPU(proc.N_PROCESSO)}`;
  }

  static getTipoArquivoPorAmbiente(): string {
    return process.env.NODE_ENV === 'production' ? '5' : '4';
  }

  static adapter(original: ProcessoJudicial): ProcessoApiData {
    const numeroProcesso =
      (original.N_PROCESSO && formatarNPU(original.N_PROCESSO)) || '';
    const descricaoHistorico = this.getDescricaoHistorico(original);
    const usuarioCadastro = this.getUsuarioCadastroPorAmbiente();
    const dataAtual = new Date().toISOString().substring(0, 10);

    const adaptedData: ProcessoApiData = {
      texto1: numeroProcesso,
      idpessoa1: (original.AUTOR && original.AUTOR.toUpperCase()) || '',
      texto2: (original.CPF_CNPJ && original.CPF_CNPJ.split('|')[0]) || '',
      idpessoa2:
        (original.REU_PRINCIPAL && original.REU_PRINCIPAL.toUpperCase()) || '',
      texto3: (original.CPFCNPJREU && original.CPFCNPJREU.split('|')[0]) || '',
      idpessoa3: (original.ADVOGADO_OFENSOR && original.ADVOGADO_OFENSOR) || '',
      idestado1: (original.UF && original.UF) || '',
      idcidade1: (original.COMARCA && original.COMARCA) || '',
      opcao1: this.isPrincipalProcesso(original) ? 'S' : 'N',
      idtabaux2: '',
      idtabaux3: '',
      idtabaux5: (original.FASE_PROCESSUAL && original.FASE_PROCESSUAL) || '14',
      idtabaux6: (original.JUSTIÇA && original.JUSTIÇA) || '',
      idtabaux8: '1',
      idtabaux11:
        (original.TIPORITOACAO && original.TIPORITOACAO) ||
        '[Não Identificado]',
      idtabaux16: (original.CLASSE_PROCESSO && original.CLASSE_PROCESSO) || '',
      data1:
        (original.DATA_AJUIZAMENTO &&
          formatDateToSQL(original.DATA_AJUIZAMENTO)) ||
        null,
      data2: (dataAtual && dataAtual) || null,
      moeda5: (original.VALOR_CAUSA && original.VALOR_CAUSA) || '0',
      idtabaux1: (original.tipo_imagem && original.tipo_imagem) || null,
      texto4: '',
      idtabaux28: '',
      idusuario1: '',
      idusuario3: '',
      idusuario2: usuarioCadastro,
      data4: (dataAtual && dataAtual) || null,
      PATH: (original.PATH && original.PATH) || '',
      Arquivo: {
        idprocesso: '',
        idtipoarquivo1: this.getTipoArquivoPorAmbiente(),
        texto1: 'INICIAL',
        data1: new Date().toISOString().substring(0, 10),
        memo1: '',
        dtinclusao1: new Date().toISOString().substring(0, 10),
      },
      Histórico: {
        Data_do_histórico: new Date().toISOString().substring(0, 10),
        Data_do_Cadastro: new Date().toISOString().substring(0, 10),
        Usuário_cadastro: usuarioCadastro,
        Descrição: descricaoHistorico,
        Farol: '',
        idtipohistorico1: '2',
        idprocesso: '',
      },
    };

    if (original.JUSTIÇA !== '3') {
      if (original.DESCONTOS_CONTA_BANCARIA == 'SIM') {
        adaptedData.idtabaux2 = '29';
        adaptedData.idtabaux28 = '46';
        adaptedData.idtabaux3 = '21';
        adaptedData.idusuario3 = '26';
      }

      if (
        original.DESCONTOS_CONTA_BANCARIA === 'NÃO' ||
        original.DESCONTOS_CONTA_BANCARIA === '' ||
        original.DESCONTOS_CONTA_BANCARIA == null
      ) {
        adaptedData.idtabaux2 = '80';
        adaptedData.idusuario3 = '84';
      }
    }

    if (original.JUSTIÇA === '3') {
      adaptedData.idtabaux2 = '41';
      adaptedData.idtabaux5 = '12';
      adaptedData.texto4 =
        (original.VARA_CARTORIO && original.VARA_CARTORIO) || '';
      adaptedData.idtabaux28 =
        (original['OBJETO PRINCIPAL DA AÇÃO'] &&
          original['OBJETO PRINCIPAL DA AÇÃO']) ||
        '';
      adaptedData.idusuario1 = '19';
      adaptedData.idusuario3 = '75';
    }

    if (original.COMARCA == 'Senador La Roque') {
      adaptedData.idcidade1 = '2185';
    }
    if (original.COMARCA == 'Regional Da Leopoldina') {
      adaptedData.idcidade1 = '4221';
    }
    if (original.COMARCA == "Itaporanga D'ajuda") {
      adaptedData.idcidade1 = '3320';
    }
    if (original.COMARCA == "Santa Luzia D'oeste") {
      adaptedData.idcidade1 = '1580';
    }
    if (original.COMARCA == "Machadinho D'oeste") {
      adaptedData.idcidade1 = '1563';
    }
    if (original.COMARCA == 'Bom Jesus De Itabapoana') {
      adaptedData.idcidade1 = '4724';
    }
    if (original.COMARCA == 'Teresina Norte 1') {
      adaptedData.idcidade1 = '2421';
    }
    if (original.UF == '18' && original.COMARCA == 'Capital') {
      adaptedData.idcidade1 = '4781';
    }

    if (adaptedData.idtabaux11 === '64') {
      adaptedData.idtabaux28 = '47';
    } else if (adaptedData.idtabaux28 === '47') {
      adaptedData.idtabaux11 = '64';
    }

    return adaptedData;
  }
}
