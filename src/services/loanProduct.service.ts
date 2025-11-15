import prisma from '../client';
import { LoanProduct, LoanType, RepaymentFrequency } from '@prisma/client';

export type LoanProductCreateInput = {
  name: string;
  type: LoanType;
  description?: string;
  interestRateMin: string; // Decimal as string
  interestRateMax: string; // Decimal as string
  repaymentFrequency: RepaymentFrequency;
  tenureMinDays: number;
  tenureMaxDays: number;
  latePenaltyRate?: string; // Decimal as string
  gracePeriodDays?: number;
  isActive?: boolean;
};

export async function list() {
  return prisma.loanProduct.findMany({ where: { deletedAt: null }, orderBy: { createdAt: 'desc' } });
}

export async function getById(id: number) {
  return prisma.loanProduct.findFirst({ where: { id, deletedAt: null } });
}

export async function create(payload: LoanProductCreateInput) {
  return prisma.loanProduct.create({
    data: {
      name: payload.name,
      type: payload.type,
      description: payload.description,
      interestRateMin: payload.interestRateMin as any,
      interestRateMax: payload.interestRateMax as any,
      repaymentFrequency: payload.repaymentFrequency,
      tenureMinDays: payload.tenureMinDays,
      tenureMaxDays: payload.tenureMaxDays,
      latePenaltyRate: (payload.latePenaltyRate ?? null) as any,
      gracePeriodDays: payload.gracePeriodDays ?? 0,
      isActive: payload.isActive ?? true
    }
  });
}

export async function update(id: number, payload: Partial<LoanProductCreateInput>) {
  return prisma.loanProduct.update({
    where: { id },
    data: {
      ...('name' in payload ? { name: payload.name } : {}),
      ...('type' in payload ? { type: payload.type } : {}),
      ...('description' in payload ? { description: payload.description } : {}),
      ...('interestRateMin' in payload ? { interestRateMin: payload.interestRateMin as any } : {}),
      ...('interestRateMax' in payload ? { interestRateMax: payload.interestRateMax as any } : {}),
      ...('repaymentFrequency' in payload ? { repaymentFrequency: payload.repaymentFrequency } : {}),
      ...('tenureMinDays' in payload ? { tenureMinDays: payload.tenureMinDays } : {}),
      ...('tenureMaxDays' in payload ? { tenureMaxDays: payload.tenureMaxDays } : {}),
      ...('latePenaltyRate' in payload ? { latePenaltyRate: (payload.latePenaltyRate ?? null) as any } : {}),
      ...('gracePeriodDays' in payload ? { gracePeriodDays: payload.gracePeriodDays } : {}),
      ...('isActive' in payload ? { isActive: payload.isActive } : {})
    }
  });
}

export async function remove(id: number) {
  await prisma.loanProduct.update({ where: { id }, data: { deletedAt: new Date(), isActive: false } });
}
