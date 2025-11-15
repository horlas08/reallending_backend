import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { getRedis } from '../services/redis';

const redis = getRedis();

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  skipSuccessfulRequests: true,
  ...(redis
    ? {
        store: (new RedisStore(({
          sendCommand: (command: string, ...args: string[]) => (redis as any).call(command, ...args)
        } as any)) as any)
      }
    : {})
} as any);
