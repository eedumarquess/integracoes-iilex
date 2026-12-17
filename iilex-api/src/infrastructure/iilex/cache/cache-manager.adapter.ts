import { Inject, Injectable } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { CachePort } from '../../../application/iilex/core/ports/cache.port';

@Injectable()
export class CacheManagerAdapter implements CachePort {
  constructor(@Inject(CACHE_MANAGER) private readonly cacheManager: Cache) {}

  async get<T = any>(key: string): Promise<T | undefined> {
    return this.cacheManager.get<T>(key);
  }

  async set<T = any>(key: string, value: T, ttlMs?: number): Promise<void> {
    await this.cacheManager.set(key, value, ttlMs);
  }
}
