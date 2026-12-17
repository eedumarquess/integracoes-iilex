import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

/**
 * Factory para configuração do TypeORM usando PostgreSQL.
 *
 * Variáveis de ambiente necessárias:
 * - DATABASE_HOST, DATABASE_PORT, DATABASE_DATABASE, DATABASE_USER, DATABASE_PASSWORD
 */
export const getDatabaseConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => {
  const prefix = process.env.NODE_ENV === 'production' ? 'PROD' : 'DEV';

  const getEnv = (key: string, defaultValue?: string) =>
    configService.get(`database.${key.toLowerCase()}`) ||
    configService.get(`database.${key}`) ||
    process.env[`${prefix}_DATABASE_${key}`] ||
    defaultValue;

  return {
    type: 'postgres',
    host: getEnv('HOST', 'localhost'),
    port: parseInt(getEnv('PORT', '5432'), 10),
    database: getEnv('DATABASE') || '',
    username: getEnv('USER') || '',
    password: getEnv('PASSWORD') || '',
    synchronize: false,
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
    logging: process.env.DB_LOGGING === 'true',
    extra: {
      connectTimeout: 10000,
    },
  } as TypeOrmModuleOptions;
};
