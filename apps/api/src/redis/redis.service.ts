import { Injectable, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis;

  constructor(private configService: ConfigService) {
    const redisUrl = this.configService.get<string>('REDIS_URL');

    if (redisUrl) {
      this.client = new Redis(redisUrl);
      this.logger.log('Redis connected');
    } else {
      // Redis URL이 없으면 기본 localhost 시도
      this.client = new Redis({
        host: this.configService.get('REDIS_HOST', 'localhost'),
        port: this.configService.get('REDIS_PORT', 6379),
        lazyConnect: true,
      });

      // 연결 실패해도 앱은 동작하도록
      this.client.on('error', (err) => {
        this.logger.warn(`Redis connection failed: ${err.message}`);
      });
    }
  }

  async onModuleDestroy() {
    await this.client.quit();
  }

  /**
   * 캐시 조회
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const data = await this.client.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      this.logger.warn(`Redis GET failed [${key}]: ${error.message}`);
      return null;
    }
  }

  /**
   * 캐시 저장 (TTL: 초 단위)
   */
  async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    try {
      await this.client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch (error) {
      this.logger.warn(`Redis SET failed [${key}]: ${error.message}`);
    }
  }

  /**
   * 캐시 삭제
   */
  async del(key: string): Promise<void> {
    try {
      await this.client.del(key);
    } catch (error) {
      this.logger.warn(`Redis DEL failed [${key}]: ${error.message}`);
    }
  }

  /**
   * 패턴으로 키 삭제
   */
  async delByPattern(pattern: string): Promise<void> {
    try {
      const keys = await this.client.keys(pattern);
      if (keys.length > 0) {
        await this.client.del(...keys);
      }
    } catch (error) {
      this.logger.warn(
        `Redis DEL pattern failed [${pattern}]: ${error.message}`,
      );
    }
  }

  // ============================================
  // Sorted Set 메서드 (트렌딩/랭킹용)
  // ============================================

  /**
   * Sorted Set에 단일 멤버 추가/업데이트
   */
  async zadd(key: string, score: number, member: string): Promise<void> {
    try {
      await this.client.zadd(key, score, member);
    } catch (error) {
      this.logger.warn(`Redis ZADD failed [${key}]: ${error.message}`);
    }
  }

  /**
   * Sorted Set에 여러 멤버 벌크 추가
   * items: [score, member][]
   */
  async zaddBulk(key: string, items: [number, string][]): Promise<void> {
    try {
      if (items.length === 0) return;

      // ioredis zadd 형식: key, score1, member1, score2, member2, ...
      const args: (string | number)[] = [];
      for (const [score, member] of items) {
        args.push(score, member);
      }

      await this.client.zadd(key, ...args);
    } catch (error) {
      this.logger.warn(`Redis ZADD bulk failed [${key}]: ${error.message}`);
    }
  }

  /**
   * Sorted Set에서 상위 N개 조회 (내림차순)
   */
  async zrevrange(key: string, start: number, stop: number): Promise<string[]> {
    try {
      return await this.client.zrevrange(key, start, stop);
    } catch (error) {
      this.logger.warn(`Redis ZREVRANGE failed [${key}]: ${error.message}`);
      return [];
    }
  }

  /**
   * Sorted Set에서 점수와 함께 상위 N개 조회 (내림차순)
   */
  async zrevrangeWithScores(
    key: string,
    start: number,
    stop: number,
  ): Promise<{ member: string; score: number }[]> {
    try {
      const result = await this.client.zrevrange(
        key,
        start,
        stop,
        'WITHSCORES',
      );

      // 결과 파싱: [member1, score1, member2, score2, ...]
      const items: { member: string; score: number }[] = [];
      for (let i = 0; i < result.length; i += 2) {
        items.push({
          member: result[i],
          score: parseFloat(result[i + 1]),
        });
      }
      return items;
    } catch (error) {
      this.logger.warn(
        `Redis ZREVRANGE WITHSCORES failed [${key}]: ${error.message}`,
      );
      return [];
    }
  }

  /**
   * Sorted Set에서 멤버 삭제
   */
  async zrem(key: string, member: string): Promise<void> {
    try {
      await this.client.zrem(key, member);
    } catch (error) {
      this.logger.warn(`Redis ZREM failed [${key}]: ${error.message}`);
    }
  }
}
