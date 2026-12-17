import { Inject, Injectable } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import type { AcmeLockPort } from '../../application/acme/ports';

@Injectable()
export class AcmeLockAdapter implements AcmeLockPort {
  constructor(@Inject(CACHE_MANAGER) private readonly cache: Cache) {}

  async acquireLock(npu: string, timeoutMs: number): Promise<boolean> {
    const key = this.getKey(npu);
    const existing = await this.cache.get(key);

    if (existing) {
      return false;
    }

    await this.cache.set(key, Date.now(), timeoutMs);
    const created = await this.cache.get(key);
    return Boolean(created);
  }

  async releaseLock(npu: string): Promise<void> {
    await this.cache.del(this.getKey(npu));
  }

  async isLocked(npu: string): Promise<boolean> {
    const existing = await this.cache.get(this.getKey(npu));
    return Boolean(existing);
  }

  private getKey(npu: string): string {
    return `global_lock_${npu}`;
  }
}
