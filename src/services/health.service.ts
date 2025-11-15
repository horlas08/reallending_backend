import prisma from '../client';
import { getRedis } from './redis';

let lastCronRuns: Record<string, string> = {};

export function setCronLastRun(name: string, date: Date = new Date()) {
  lastCronRuns[name] = date.toISOString();
}

export function getCronLastRuns() {
  return { ...lastCronRuns };
}

export async function getHealth() {
  // DB check
  let db = 'ok';
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    db = 'error';
  }

  // Redis check (optional)
  let cache: 'ok' | 'disabled' | 'error' = 'disabled';
  try {
    const redis = getRedis();
    if (redis) {
      await redis.ping();
      cache = 'ok';
    }
  } catch {
    cache = 'error';
  }

  return {
    status: db === 'ok' ? 'ok' : 'degraded',
    db,
    cache,
    cron: getCronLastRuns()
  };
}
