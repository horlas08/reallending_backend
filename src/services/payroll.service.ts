import prisma from '../client';
import { PayrollStatus } from '@prisma/client';

export async function createMandate(userId: number, employerId: number) {
  const pi = await prisma.payrollInfo.upsert({
    where: { userId },
    update: { employerId, mandateSigned: true, status: 'ACTIVE' as PayrollStatus },
    create: { userId, employerId, mandateSigned: true, status: 'ACTIVE' as PayrollStatus }
  });
  await prisma.auditLog.create({
    data: { actorId: userId, entityType: 'PayrollInfo', entityId: pi.id, action: 'MANDATE_SIGNED', meta: { employerId } as any }
  });
  return pi;
}

export async function listMandatesAdmin() {
  return prisma.payrollInfo.findMany({ where: { deletedAt: null }, include: { user: true, employer: true } });
}

export async function monthlyRunAdmin() {
  // Placeholder: just create an audit log entry
  await prisma.auditLog.create({ data: { actorId: null, entityType: 'Payroll', entityId: null, action: 'MONTHLY_RUN', meta: {} } });
  return { ok: true };
}
