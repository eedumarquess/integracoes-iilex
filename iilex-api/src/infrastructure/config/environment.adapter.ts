import { IEnvironmentPort } from '../../application/cadastro/ports/environment.port';

export class EnvironmentAdapter implements IEnvironmentPort {
  isProd(): boolean {
    return process.env.NODE_ENV === 'production';
  }
}
