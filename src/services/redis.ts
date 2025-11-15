import Redis from 'ioredis';
import config from '../config/config';

let client: Redis | null = null;

export function getRedis() {
  if (!config.redis?.url) return null;
  if (client) return client;
  client = new Redis(config.redis.url);
  return client;
}
