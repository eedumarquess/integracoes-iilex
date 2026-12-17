import {
  getNomeRegistro,
  filtrarRegistrosPorMesmoNome,
} from './cadastro-base.use-case';
import { PessoaRegistro } from '../ports/cadastro-iilex.gateway';

describe('getNomeRegistro', () => {
  it('retorna texto1 quando presente', () => {
    const r: PessoaRegistro = { idregistro: '1', texto1: 'Nome 1' };
    expect(getNomeRegistro(r)).toBe('Nome 1');
  });

  it('retorna nome quando texto1 ausente', () => {
    const r: PessoaRegistro = { idregistro: '1', nome: 'Nome 2' };
    expect(getNomeRegistro(r)).toBe('Nome 2');
  });

  it('prefere texto1 sobre nome', () => {
    const r: PessoaRegistro = {
      idregistro: '1',
      texto1: 'Texto1',
      nome: 'Nome',
    };
    expect(getNomeRegistro(r)).toBe('Texto1');
  });

  it('retorna string vazia quando ambos ausentes', () => {
    const r: PessoaRegistro = { idregistro: '1' };
    expect(getNomeRegistro(r)).toBe('');
  });
});

describe('filtrarRegistrosPorMesmoNome', () => {
  const getNome = (r: PessoaRegistro) => getNomeRegistro(r);

  it('mantém registros com mesmo nome normalizado', () => {
    const registros: PessoaRegistro[] = [
      { idregistro: '1', texto1: 'João Silva' },
      { idregistro: '2', texto1: 'JOAO SILVA' },
      { idregistro: '3', texto1: 'Maria' },
    ];
    const result = filtrarRegistrosPorMesmoNome(
      registros,
      'João Silva',
      getNome,
    );
    expect(result).toHaveLength(2);
    expect(result.map((r) => r.idregistro)).toEqual(['1', '2']);
  });

  it('remove acentos na comparação', () => {
    const registros: PessoaRegistro[] = [
      { idregistro: '1', texto1: 'José da Silva' },
      { idregistro: '2', texto1: 'JOSE DA SILVA' },
    ];
    const result = filtrarRegistrosPorMesmoNome(
      registros,
      'José da Silva',
      getNome,
    );
    expect(result).toHaveLength(2);
  });

  it('retorna vazio quando nenhum coincide', () => {
    const registros: PessoaRegistro[] = [
      { idregistro: '1', texto1: 'Maria' },
      { idregistro: '2', texto1: 'Pedro' },
    ];
    const result = filtrarRegistrosPorMesmoNome(registros, 'João', getNome);
    expect(result).toHaveLength(0);
  });

  it('retorna lista vazia para registros vazios', () => {
    const result = filtrarRegistrosPorMesmoNome([], 'Qualquer', getNome);
    expect(result).toEqual([]);
  });

  it('normaliza espaços múltiplos', () => {
    const registros: PessoaRegistro[] = [
      { idregistro: '1', texto1: 'João   Silva' },
    ];
    const result = filtrarRegistrosPorMesmoNome(
      registros,
      'João Silva',
      getNome,
    );
    expect(result).toHaveLength(1);
  });
});
