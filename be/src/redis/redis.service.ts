import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private redisClient: Redis;
  private isConnected = false;

  onModuleInit() {
    // Connect to Redis. We'll use fallback logic if it fails so local dev without Redis doesn't crash completely.
    this.redisClient = new Redis(
      process.env.REDIS_URL || 'redis://localhost:6379',
      {
        maxRetriesPerRequest: 3,
        retryStrategy(times) {
          if (times > 3) {
            return null; // Stop retrying after 3 times
          }
          return Math.min(times * 50, 2000);
        },
      },
    );

    this.redisClient.on('connect', () => {
      this.isConnected = true;
      this.logger.log('Connected to Redis');
    });

    this.redisClient.on('error', (err) => {
      this.isConnected = false;
      this.logger.warn(
        `Redis connection error: ${err.message}. Caching will be bypassed.`,
      );
    });
  }

  onModuleDestroy() {
    if (this.redisClient) {
      this.redisClient.disconnect();
    }
  }

  async get<T>(key: string): Promise<T | null> {
    if (!this.isConnected) return null;
    try {
      const value = await this.redisClient.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      this.logger.error(
        `Error getting key ${key} from Redis: ${error.message}`,
      );
      return null;
    }
  }

  async set(key: string, value: any, ttlSeconds?: number): Promise<void> {
    if (!this.isConnected) return;
    try {
      const stringValue = JSON.stringify(value);
      if (ttlSeconds) {
        await this.redisClient.set(key, stringValue, 'EX', ttlSeconds);
      } else {
        await this.redisClient.set(key, stringValue);
      }
    } catch (error) {
      this.logger.error(`Error setting key ${key} to Redis: ${error.message}`);
    }
  }

  async del(key: string): Promise<void> {
    if (!this.isConnected) return;
    try {
      await this.redisClient.del(key);
    } catch (error) {
      this.logger.error(
        `Error deleting key ${key} from Redis: ${error.message}`,
      );
    }
  }

  async incr(key: string, ttlSeconds?: number): Promise<number> {
    if (!this.isConnected) return 0;
    try {
      const val = await this.redisClient.incr(key);
      if (val === 1 && ttlSeconds) {
        await this.redisClient.expire(key, ttlSeconds);
      }
      return val;
    } catch (error) {
      this.logger.error(
        `Error incrementing key ${key} in Redis: ${error.message}`,
      );
      return 0;
    }
  }

  async flushAll(): Promise<void> {
    if (!this.isConnected) return;
    try {
      await this.redisClient.flushall();
    } catch (error) {
      this.logger.error(`Error flushing Redis: ${error.message}`);
    }
  }
}
