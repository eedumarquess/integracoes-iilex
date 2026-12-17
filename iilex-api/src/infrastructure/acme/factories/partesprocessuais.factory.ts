import { PartesProcessuais } from '../../../domain/processo/processo.interface';

export class PartesProcessuaisFactory {
  static adapter({
    autor,
    reu,
    environment,
  }: {
    autor: string[];
    reu: string[];
    environment: string;
  }): PartesProcessuais {
    const adaptedData: PartesProcessuais = {
      idprocesso: '',
      partes: [],
    };

    if (autor && autor.length > 0 && autor.some((a) => a && a.trim())) {
      const autoresPartes = autor.slice(1);

      autoresPartes.forEach((autor) => {
        adaptedData.partes.push({
          Nome: autor,
          Forma_de_Participação: '10',
        });
      });
    }

    if (reu && reu.length > 0 && reu.some((r) => r && r.trim())) {
      const reuPartes = reu.slice(1);

      reuPartes.forEach((originalNomeReu) => {
        let nomeFinalReu = originalNomeReu;

        if (originalNomeReu === '1001') {
          nomeFinalReu = environment === 'production' ? '1001' : '9001';
        } else if (originalNomeReu === '1002') {
          nomeFinalReu = environment === 'production' ? '1002' : '9002';
        }

        adaptedData.partes.push({
          Nome: nomeFinalReu,
          Forma_de_Participação: '15',
        });
      });
    }

    return adaptedData;
  }
}
