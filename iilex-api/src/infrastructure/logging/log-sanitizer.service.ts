import { Injectable } from '@nestjs/common';

@Injectable()
export class LogSanitizerService {
  private readonly sensitiveFields = [
    'password',
    'senha',
    'token',
    'authorization',
    'apiKey',
    'apiSecret',
    'secret',
    'cpf',
    'cnpj',
    'email',
    'telefone',
    'phone',
    'celular',
    'rg',
    'cnh',
    'passaporte',
    'cartaoCredito',
    'creditCard',
    'cvv',
    'pin',
    'endereco',
    'address',
    'cep',
    'zipCode',
    'nome',
    'name',
  ];

  private readonly whitelistedFields = [
    'npu',
    'processoId',
    'idDocumento',
    'idExterno',
    'operation',
    'status',
    'statusCode',
    'method',
    'url',
    'duration',
    'timestamp',
    'level',
    'module',
    'attempt',
    'maxAttempts',
    'tribunal',
    'tipo',
    'categoria',
  ];

  sanitize(data: any): any {
    if (data === null || data === undefined) return data;
    if (typeof data === 'string') return this.sanitizeString(data);
    if (typeof data === 'number' || typeof data === 'boolean') return data;
    if (Array.isArray(data)) return data.map((item) => this.sanitize(item));
    if (typeof data === 'object') return this.sanitizeObject(data);
    return data;
  }

  private sanitizeString(str: string): string {
    let sanitized = str;
    sanitized = sanitized.replace(
      /\b\d{3}\.\d{3}\.(\d{3})-\d{2}\b/g,
      '***.***.***-**',
    );
    sanitized = sanitized.replace(/\b\d{11}\b/g, (match) => {
      if (this.looksLikeCPF(match)) return '***********';
      return match;
    });
    sanitized = sanitized.replace(
      /\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/g,
      '**.***.***/****-**',
    );
    sanitized = sanitized.replace(
      /\b([a-zA-Z0-9])[a-zA-Z0-9._-]*@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/g,
      '$1***@$2',
    );
    sanitized = sanitized.replace(
      /\((\d{2})\)\s*\d{4,5}-\d{4}/g,
      '($1) *****-****',
    );
    sanitized = sanitized.replace(/R\$\s*[\d.,]+/gi, 'R$ [REDACTED]');
    return sanitized;
  }

  private looksLikeCPF(str: string): boolean {
    if (/^(\d)\1{10}$/.test(str)) return false;
    return true;
  }

  private sanitizeObject(obj: any, depth: number = 0): any {
    if (depth > 5) return '[Object - profundidade máxima atingida]';
    const sanitized: any = {};
    for (const key of Object.keys(obj)) {
      const lowerKey = key.toLowerCase();
      const value = obj[key];
      if (this.isWhitelisted(key)) {
        sanitized[key] = value;
      } else if (this.isSensitiveField(lowerKey)) {
        sanitized[key] = this.maskSensitiveField(key, value);
      } else if (value === null || value === undefined) {
        sanitized[key] = value;
      } else if (typeof value === 'string') {
        sanitized[key] = this.sanitizeString(value);
      } else if (typeof value === 'object') {
        sanitized[key] = this.sanitizeObject(value, depth + 1);
      } else {
        sanitized[key] = value;
      }
    }
    return sanitized;
  }

  private isWhitelisted(fieldName: string): boolean {
    return this.whitelistedFields.some(
      (field) => fieldName.toLowerCase() === field.toLowerCase(),
    );
  }

  private isSensitiveField(fieldName: string): boolean {
    return this.sensitiveFields.some((field) =>
      fieldName.includes(field.toLowerCase()),
    );
  }

  private maskSensitiveField(fieldName: string, value: any): string {
    if (value === null || value === undefined) return value;
    const lowerFieldName = fieldName.toLowerCase();
    if (lowerFieldName.includes('cpf')) return this.maskCPF(String(value));
    if (lowerFieldName.includes('cnpj')) return this.maskCNPJ(String(value));
    if (lowerFieldName.includes('email')) return this.maskEmail(String(value));
    if (
      lowerFieldName.includes('telefone') ||
      lowerFieldName.includes('phone') ||
      lowerFieldName.includes('celular')
    ) {
      return this.maskPhone(String(value));
    }
    if (lowerFieldName.includes('nome') || lowerFieldName.includes('name'))
      return this.maskName(String(value));
    if (
      lowerFieldName.includes('endereco') ||
      lowerFieldName.includes('address')
    )
      return '[REDACTED]';
    return '***REDACTED***';
  }

  private maskCPF(cpf: string): string {
    const digits = cpf.replace(/\D/g, '');
    if (digits.length === 11) return `***.***.${digits.substring(6, 9)}-**`;
    return '***.***.***-**';
  }

  private maskCNPJ(_cnpj: string): string {
    return '**.***.***/****-**';
  }

  private maskEmail(email: string): string {
    const match = email.match(/^([a-zA-Z0-9])[a-zA-Z0-9._-]*@(.+)$/);
    if (match) return `${match[1]}***@${match[2]}`;
    return '***@***.***';
  }

  private maskPhone(phone: string): string {
    const match = phone.match(/\((\d{2})\)/);
    if (match) return `(${match[1]}) *****-****`;
    return '*****-****';
  }

  private maskName(name: string): string {
    if (!name || name.length < 3) return '***';
    return name.substring(0, 3) + '***';
  }

  hasSensitiveData(data: any): boolean {
    if (!data || typeof data !== 'object') return false;
    const checkObject = (obj: any, depth: number = 0): boolean => {
      if (depth > 5) return false;
      for (const key of Object.keys(obj)) {
        const lowerKey = key.toLowerCase();
        if (this.isSensitiveField(lowerKey)) return true;
        const value = obj[key];
        if (value && typeof value === 'object') {
          if (checkObject(value, depth + 1)) return true;
        }
      }
      return false;
    };
    return checkObject(data);
  }
}
