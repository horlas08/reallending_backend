import prisma from '../client';
import { EmployerStatus } from '@prisma/client';

export type EmployerCreateInput = {
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  cacNumber?: string | null;
  status?: EmployerStatus;
};

export async function list() {
  return prisma.employer.findMany({ where: { deletedAt: null }, orderBy: { createdAt: 'desc' } });
}

export async function getById(id: number) {
  return prisma.employer.findFirst({ where: { id, deletedAt: null } });
}

export async function create(input: EmployerCreateInput) {
  return prisma.employer.create({ data: { ...input } });
}

export async function update(id: number, input: Partial<EmployerCreateInput>) {
  return prisma.employer.update({ where: { id }, data: { ...input } });
}

export async function remove(id: number) {
  return prisma.employer.update({ where: { id }, data: { deletedAt: new Date(), status: EmployerStatus.INACTIVE } });
}
