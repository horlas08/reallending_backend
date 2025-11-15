import prisma from '../client';
import config from '../config/config';
import * as crc from './integrations/crc';

export async function getLatest(userId: number) {
  const ttlDays = Number(config.crc.cacheTtlDays || 30);
  const since = new Date(Date.now() - ttlDays * 24 * 60 * 60 * 1000);
  return prisma.creditReport.findFirst({
    where: { userId, deletedAt: null, cachedAt: { gte: since } },
    orderBy: { cachedAt: 'desc' }
  });
}

export type RunCheckInput = {
  force?: boolean;
};

export async function runCheck(userId: number, input: RunCheckInput = {}) {
  if (!input.force) {
    const cached = await getLatest(userId);
    if (cached) return cached;
  }
  const kyc = await prisma.kyc.findUnique({ where: { userId } });
  const bvn = kyc?.bvn || '';
  const result = await crc.fetchReportByBvn(bvn);
  return prisma.creditReport.create({
    data: {
      userId,
      score: (result as any)?.score ?? null,
      grade: (result as any)?.grade ?? null,
      fraudFlag: !!(result as any)?.fraudFlag,
      report: result as any,
      cachedAt: new Date()
    }
  });
}
