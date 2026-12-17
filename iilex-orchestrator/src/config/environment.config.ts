export interface IilexConfig {
  url: string;
  username: string;
  password: string;
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variável de ambiente obrigatória ausente: ${name}`);
  }
  return value;
}

export class EnvironmentConfig {
  static getIilexConfig(): IilexConfig {
    const nodeEnv = process.env.NODE_ENV || 'development';
    const prefix = nodeEnv === 'production' ? 'PROD' : 'DEV';

    return {
      url: requireEnv(`${prefix}_IILEX_URL`),
      username: requireEnv(`${prefix}_IILEX_USERNAME`),
      password: requireEnv(`${prefix}_IILEX_PASSWORD`),
    };
  }

  static getOracleConfig() {
    const nodeEnv = process.env.NODE_ENV || 'development';
    
    if (nodeEnv === 'production') {
      return {
        user: process.env.PROD_ORACLE_USER || process.env.ORACLE_USER,
        password: process.env.PROD_ORACLE_PASSWORD || process.env.ORACLE_PASSWORD,
        connectString: process.env.PROD_ORACLE_CONNECT_STRING || process.env.ORACLE_CONNECT_STRING
      };
    } else {
      return {
        user: process.env.DEV_ORACLE_USER || process.env.ORACLE_USER,
        password: process.env.DEV_ORACLE_PASSWORD || process.env.ORACLE_PASSWORD,
        connectString: process.env.DEV_ORACLE_CONNECT_STRING || process.env.ORACLE_CONNECT_STRING
      };
    }
  }
}
