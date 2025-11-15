import prisma from '../client';

export async function listActive() {
  return prisma.repaymentPeriod.findMany({ where: { isActive: true, deletedAt: null }, orderBy: { tenureDays: 'asc' } });
}
