import prisma from '../client';

export async function listForUser(userId: number) {
  return prisma.transaction.findMany({ where: { userId, deletedAt: null }, orderBy: { createdAt: 'desc' } });
}

export type AdminListQuery = {
  userId?: number;
  loanId?: number;
  status?: string;
  type?: string;
};

export async function listAdmin(query: AdminListQuery) {
  return prisma.transaction.findMany({
    where: {
      deletedAt: null,
      ...(query.userId ? { userId: query.userId } : {}),
      ...(query.loanId ? { loanId: query.loanId } : {}),
      ...(query.status ? { status: query.status as any } : {}),
      ...(query.type ? { type: query.type as any } : {})
    },
    orderBy: { createdAt: 'desc' }
  });
}
