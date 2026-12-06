import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { RedisService } from '../redis/redis.service.js';

@Controller('api/health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Get()
  async check() {
    let database: 'connected' | 'unavailable' = 'unavailable';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      database = 'connected';
    } catch {
      database = 'unavailable';
    }

    const redis = await this.redis.getStatus();

    return {
      status: 'ok',
      service: 'invitara-api',
      timestamp: new Date().toISOString(),
      dependencies: {
        database,
        redis,
      },
    };
  }
}

