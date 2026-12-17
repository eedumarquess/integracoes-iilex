import { Provider } from '@nestjs/common';
import * as oracledb from 'oracledb';
import { EnvironmentConfig } from '../config/environment.config';

export const oracleProvider: Provider = {
  provide: 'ORACLE_CONNECTION',
  useFactory: async () => {
    const oracleConfig = EnvironmentConfig.getOracleConfig();
    const nodeEnv = process.env.NODE_ENV || 'development';
    
    if (nodeEnv !== 'development') {
      oracledb.initOracleClient({ libDir: null });
    }
    
    return await oracledb.getConnection({
      user: oracleConfig.user,
      password: oracleConfig.password,
      connectString: oracleConfig.connectString,
    });
  },
}; 