import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AcmeConfigPort } from '../../application/acme/ports';

@Injectable()
export class AcmeConfigAdapter implements AcmeConfigPort {
  constructor(private readonly configService: ConfigService) {}

  get(key: string): string | boolean | number | undefined {
    return this.configService.get(key);
  }
}
