import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Redis } from 'ioredis';

interface MemoryEntry {
  value: string;
  expiresAt: number | null;
}

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis | null = null;
  private isConnected = false;
  private readonly memoryFallback = new Map<string, MemoryEntry>();

  constructor() {
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
    if (process.env.NODE_ENV === 'test' || process.env.DISABLE_REDIS === 'true') {
      return;
    }

    try {
      this.client = new Redis(redisUrl, {
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
        retryStrategy: () => null,
      });

      this.client.on('ready', () => {
        this.isConnected = true;
      });

      this.client.on('error', (err) => {
        if (this.isConnected) {
          this.logger.warn(`Redis error, using memory fallback: ${err.message}`);
        }
        this.isConnected = false;
      });

      this.client.connect().catch(() => {
        this.isConnected = false;
      });
    } catch {
      this.client = null;
      this.isConnected = false;
    }
  }

  async onModuleDestroy() {
    if (this.client) {
      await this.client.quit().catch(() => undefined);
    }
  }

  async get(key: string): Promise<string | null> {
    if (this.client && this.isConnected) {
      try {
        return await this.client.get(key);
      } catch {
        this.isConnected = false;
      }
    }
    const entry = this.memoryFallback.get(key);
    if (!entry) return null;
    if (entry.expiresAt !== null && Date.now() > entry.expiresAt) {
      this.memoryFallback.delete(key);
      return null;
    }
    return entry.value;
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (this.client && this.isConnected) {
      try {
        if (ttlSeconds && ttlSeconds > 0) {
          await this.client.set(key, value, 'EX', ttlSeconds);
        } else {
          await this.client.set(key, value);
        }
        return;
      } catch {
        this.isConnected = false;
      }
    }
    this.memoryFallback.set(key, {
      value,
      expiresAt: ttlSeconds && ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : null,
    });
  }

  async del(key: string): Promise<void> {
    if (this.client && this.isConnected) {
      try {
        await this.client.del(key);
      } catch {
        this.isConnected = false;
      }
    }
    this.memoryFallback.delete(key);
  }

  async getStatus(): Promise<'connected' | 'fallback'> {
    if (this.client && this.isConnected) {
      try {
        await this.client.ping();
        return 'connected';
      } catch {
        this.isConnected = false;
      }
    }
    return 'fallback';
  }
}

