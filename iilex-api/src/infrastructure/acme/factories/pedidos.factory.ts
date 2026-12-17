import { Pedidos } from '../../../domain/processo/processo.interface';

export class PedidosFactory {
  static adapter({
    idprocesso,
    empresa,
    adverso,
    n_cnj,
    pedidos,
    valores,
  }: {
    idprocesso: string;
    empresa: string;
    adverso: string;
    n_cnj: string;
    pedidos: string[];
    valores: string[];
  }): Pedidos {
    const adaptedData: Pedidos = {
      idprocesso: idprocesso,
      pedidos: [],
    };

    pedidos.forEach((pedido, index) => {
      const valorString = valores[index];
      let cleanedValor: number | null = null;

      if (valorString) {
        const numericString = valorString
          .replace('R$', '')
          .replace(/\s/g, '')
          .replace(/\./g, '')
          .replace(',', '.');

        const parsedValue = parseFloat(numericString);

        if (!isNaN(parsedValue)) {
          cleanedValor = parsedValue;
        } else {
          cleanedValor = null;
        }
      }

      adaptedData.pedidos.push({
        idtabaux12: '1',
        idpessoa1: empresa,
        idpessoa2: adverso,
        texto1: n_cnj,
        idtabaux6: pedido,
        moeda1: cleanedValor,
      });
    });

    return adaptedData;
  }
}
