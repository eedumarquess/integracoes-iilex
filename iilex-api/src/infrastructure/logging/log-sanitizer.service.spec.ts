import { LogSanitizerService } from './log-sanitizer.service';

describe('LogSanitizerService', () => {
  let service: LogSanitizerService;

  beforeEach(() => {
    service = new LogSanitizerService();
  });

  describe('sanitize - CPF', () => {
    it('deve sanitizar CPF formatado', () => {
      const input = { cpf: '123.456.789-00' };
      const result = service.sanitize(input);
      expect(result.cpf).toBe('***.***.789-**');
    });

    it('deve sanitizar CPF sem formatação', () => {
      const input = { cpf: '12345678900' };
      const result = service.sanitize(input);
      expect(result.cpf).toBe('***.***.789-**');
    });

    it('deve sanitizar CPF em string', () => {
      const input = 'CPF do usuário: 123.456.789-00';
      const result = service.sanitize(input);
      expect(result).toBe('CPF do usuário: ***.***.***-**');
    });
  });

  describe('sanitize - CNPJ', () => {
    it('deve sanitizar CNPJ formatado', () => {
      const input = { cnpj: '12.345.678/0001-90' };
      const result = service.sanitize(input);
      expect(result.cnpj).toBe('**.***.***/****-**');
    });

    it('deve sanitizar CNPJ em string', () => {
      const input = 'CNPJ: 12.345.678/0001-90';
      const result = service.sanitize(input);
      expect(result).toBe('CNPJ: **.***.***/****-**');
    });
  });

  describe('sanitize - Email', () => {
    it('deve sanitizar email', () => {
      const input = { email: 'usuario@example.com' };
      const result = service.sanitize(input);
      expect(result.email).toBe('u***@example.com');
    });

    it('deve sanitizar email em string', () => {
      const input = 'Contato: joao.silva@empresa.com.br';
      const result = service.sanitize(input);
      expect(result).toBe('Contato: j***@empresa.com.br');
    });
  });

  describe('sanitize - Telefone', () => {
    it('deve sanitizar telefone formatado', () => {
      const input = { telefone: '(11) 98765-4321' };
      const result = service.sanitize(input);
      expect(result.telefone).toBe('(11) *****-****');
    });

    it('deve sanitizar telefone em string', () => {
      const input = 'Telefone: (11) 98765-4321';
      const result = service.sanitize(input);
      expect(result).toBe('Telefone: (11) *****-****');
    });
  });

  describe('sanitize - Valores Monetários', () => {
    it('deve sanitizar valor monetário', () => {
      const input = 'Valor da causa: R$ 10.000,00';
      const result = service.sanitize(input);
      expect(result).toBe('Valor da causa: R$ [REDACTED]');
    });

    it('deve sanitizar múltiplos valores', () => {
      const input = 'Total: R$ 5.000,00 + R$ 3.000,00';
      const result = service.sanitize(input);
      expect(result).toBe('Total: R$ [REDACTED] + R$ [REDACTED]');
    });
  });

  describe('sanitize - Nomes', () => {
    it('deve sanitizar nome completo', () => {
      const input = { nome: 'João da Silva' };
      const result = service.sanitize(input);
      expect(result.nome).toBe('Joã***');
    });

    it('deve sanitizar nome curto', () => {
      const input = { nome: 'Jo' };
      const result = service.sanitize(input);
      expect(result.nome).toBe('***');
    });
  });

  describe('sanitize - Campos Sensíveis', () => {
    it('deve sanitizar senha', () => {
      const input = { password: 'senha123' };
      const result = service.sanitize(input);
      expect(result.password).toBe('***REDACTED***');
    });

    it('deve sanitizar token', () => {
      const input = { token: 'abc123xyz' };
      const result = service.sanitize(input);
      expect(result.token).toBe('***REDACTED***');
    });

    it('deve sanitizar endereço', () => {
      const input = { endereco: 'Rua Exemplo, 123' };
      const result = service.sanitize(input);
      expect(result.endereco).toBe('[REDACTED]');
    });
  });

  describe('sanitize - Whitelist', () => {
    it('não deve sanitizar campos na whitelist', () => {
      const input = {
        npu: '0001234-56.2024.8.26.0100',
        processoId: '12345',
        operation: 'processDocument',
        status: 'success',
      };
      const result = service.sanitize(input);
      expect(result).toEqual(input);
    });
  });

  describe('sanitize - Objetos Complexos', () => {
    it('deve sanitizar objetos aninhados', () => {
      const input = {
        processo: {
          npu: '0001234-56.2024.8.26.0100',
          parte: {
            nome: 'João Silva',
            cpf: '123.456.789-00',
            email: 'joao@example.com',
          },
        },
      };
      const result = service.sanitize(input);
      expect(result.processo.npu).toBe('0001234-56.2024.8.26.0100');
      expect(result.processo.parte.nome).toBe('Joã***');
      expect(result.processo.parte.cpf).toBe('***.***.789-**');
      expect(result.processo.parte.email).toBe('j***@example.com');
    });

    it('deve sanitizar arrays', () => {
      const input = {
        partes: [
          { nome: 'João Silva', cpf: '123.456.789-00' },
          { nome: 'Maria Santos', cpf: '987.654.321-00' },
        ],
      };
      const result = service.sanitize(input);
      expect(result.partes[0].nome).toBe('Joã***');
      expect(result.partes[0].cpf).toBe('***.***.789-**');
      expect(result.partes[1].nome).toBe('Mar***');
      expect(result.partes[1].cpf).toBe('***.***.321-**');
    });
  });

  describe('sanitize - Tipos Primitivos', () => {
    it('deve retornar null sem modificar', () => {
      expect(service.sanitize(null)).toBeNull();
    });

    it('deve retornar undefined sem modificar', () => {
      expect(service.sanitize(undefined)).toBeUndefined();
    });

    it('deve retornar números sem modificar', () => {
      expect(service.sanitize(123)).toBe(123);
    });

    it('deve retornar booleanos sem modificar', () => {
      expect(service.sanitize(true)).toBe(true);
      expect(service.sanitize(false)).toBe(false);
    });
  });

  describe('hasSensitiveData', () => {
    it('deve detectar dados sensíveis', () => {
      const input = { cpf: '123.456.789-00', nome: 'João' };
      expect(service.hasSensitiveData(input)).toBe(true);
    });

    it('não deve detectar dados não sensíveis', () => {
      const input = { npu: '0001234-56.2024.8.26.0100', status: 'success' };
      expect(service.hasSensitiveData(input)).toBe(false);
    });

    it('deve detectar dados sensíveis em objetos aninhados', () => {
      const input = {
        processo: {
          npu: '0001234-56.2024.8.26.0100',
          parte: { cpf: '123.456.789-00' },
        },
      };
      expect(service.hasSensitiveData(input)).toBe(true);
    });

    it('deve retornar false para não objetos', () => {
      expect(service.hasSensitiveData('string')).toBe(false);
      expect(service.hasSensitiveData(123)).toBe(false);
      expect(service.hasSensitiveData(null)).toBe(false);
    });
  });

  describe('sanitize - Casos Especiais', () => {
    it('deve lidar com strings vazias', () => {
      const input = { cpf: '' };
      const result = service.sanitize(input);
      expect(result.cpf).toBe('***.***.***-**');
    });

    it('deve lidar com valores null em objetos', () => {
      const input = { cpf: null, nome: 'João' };
      const result = service.sanitize(input);
      expect(result.cpf).toBeNull();
      expect(result.nome).toBe('Joã***');
    });

    it('deve prevenir recursão infinita', () => {
      const input: any = { npu: '123' };
      input.self = input; // Referência circular

      // Não deve lançar erro
      expect(() => service.sanitize(input)).not.toThrow();
    });
  });

  describe('sanitize - Múltiplos Dados Sensíveis', () => {
    it('deve sanitizar múltiplos tipos de dados em uma string', () => {
      const input =
        'CPF: 123.456.789-00, Email: joao@example.com, Tel: (11) 98765-4321';
      const result = service.sanitize(input);
      expect(result).toContain('***.***.***-**');
      expect(result).toContain('j***@example.com');
      expect(result).toContain('(11) *****-****');
    });

    it('deve sanitizar objeto com múltiplos campos sensíveis', () => {
      const input = {
        cpf: '123.456.789-00',
        email: 'usuario@example.com',
        telefone: '(11) 98765-4321',
        senha: 'senha123',
        npu: '0001234-56.2024.8.26.0100',
      };
      const result = service.sanitize(input);
      expect(result.cpf).toBe('***.***.789-**');
      expect(result.email).toBe('u***@example.com');
      expect(result.telefone).toBe('(11) *****-****');
      expect(result.senha).toBe('***REDACTED***');
      expect(result.npu).toBe('0001234-56.2024.8.26.0100'); // Whitelist
    });
  });
});
