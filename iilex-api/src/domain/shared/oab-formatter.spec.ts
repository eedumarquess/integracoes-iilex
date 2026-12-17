import { formatOab } from './oab-formatter';

describe('formatOab', () => {
  it('deve retornar string no padrão OAB/UF-numero', () => {
    expect(formatOab('SP', '123456')).toBe('OAB/SP-123456');
    expect(formatOab('RJ', '789')).toBe('OAB/RJ-789');
  });

  it('deve aceitar UF e número vazios', () => {
    expect(formatOab('', '123')).toBe('OAB/-123');
    expect(formatOab('SP', '')).toBe('OAB/SP-');
  });
});
