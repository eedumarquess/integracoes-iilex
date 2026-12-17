import { config } from 'dotenv';
config();

export default () => {
  const nodeEnv = process.env.NODE_ENV || 'development';

  const prefix = nodeEnv === 'production' ? 'PROD' : 'DEV';

  const getEnv = (key: string, required = false) => {
    const value = process.env[`${prefix}_${key}`] || '';
    if (required && !value) {
      throw new Error(
        `Missing required environment variable: ${prefix}_${key}`,
      );
    }
    return value;
  };

  const getEnvBoolean = (key: string, defaultValue = false) => {
    const value = process.env[`${prefix}_${key}`];
    if (!value) return defaultValue;
    return value.toLowerCase() === 'true';
  };

  const systemConfig = {
    acme: getEnvBoolean('USE_ACME_MODULE'),
    citacao: getEnvBoolean('USE_CITACAO_MODULE'),
    partes: getEnvBoolean('USE_PARTES_MODULE'),
    pedidos: getEnvBoolean('USE_PEDIDOS_MODULE'),
  };

  // TEMPORÁRIO: Log para verificar configuração do módulo de citação
  console.log('═══════════════════════════════════════════════════════════');
  console.log('🔧 CONFIGURAÇÃO DO SISTEMA - MÓDULOS');
  console.log('═══════════════════════════════════════════════════════════');
  console.log(`Ambiente: ${nodeEnv.toUpperCase()}`);
  console.log(`Prefixo usado: ${prefix}_`);
  console.log(
    `USE_ACME_MODULE: ${process.env[`${prefix}_USE_ACME_MODULE`] || 'não definido'} → ${systemConfig.acme} (${typeof systemConfig.acme})`,
  );
  console.log(
    `USE_CITACAO_MODULE: ${process.env[`${prefix}_USE_CITACAO_MODULE`] || 'não definido'} → ${systemConfig.citacao} (${typeof systemConfig.citacao})`,
  );
  console.log(
    `USE_PARTES_MODULE: ${process.env[`${prefix}_USE_PARTES_MODULE`] || 'não definido'} → ${systemConfig.partes} (${typeof systemConfig.partes})`,
  );
  console.log(
    `USE_PEDIDOS_MODULE: ${process.env[`${prefix}_USE_PEDIDOS_MODULE`] || 'não definido'} → ${systemConfig.pedidos} (${typeof systemConfig.pedidos})`,
  );
  console.log('═══════════════════════════════════════════════════════════');
  console.log(
    `✅ Módulo de Citação está: ${systemConfig.citacao ? 'ATIVADO' : 'DESATIVADO'}`,
  );
  console.log('═══════════════════════════════════════════════════════════\n');

  return {
    system: systemConfig,
    database: {
      host: getEnv('DATABASE_HOST', true),
      port: getEnv('DATABASE_PORT', true),
      database: getEnv('DATABASE_DATABASE', true),
      user: getEnv('DATABASE_USER', true),
      password: getEnv('DATABASE_PASSWORD', true),
    },
    manager: {
      urlToken: getEnv('MANAGER_URL_TOKEN'),
      urlAddDocumentos: getEnv('MANAGER_URL_ADD_DOCUMENTOS'),
    },
    kurier: {
      urlToken: getEnv('KURIER_URL_TOKEN'),
      urlGetDocumentos: getEnv('KURIER_URL_GET_DOCUMENTOS'),
    },
    iilex: {
      url: getEnv('IILEX_URL'),
      username: getEnv('IILEX_USERNAME'),
      password: getEnv('IILEX_PASSWORD'),
    },
  };
};
