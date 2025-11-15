import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as service from '../services/loan.service';
import * as overdue from '../services/overdue.service';
import * as recurring from '../services/recurring.service';
import prisma from '../client';

export const review = async (req: Request, res: Response) => {
  const loanId = Number(req.params.id);
  const updated = await service.review(loanId, req.body?.notes);
  return res.status(httpStatus.OK).json({ data: updated });
};

export const approve = async (req: Request, res: Response) => {
  const loanId = Number(req.params.id);
  const updated = await service.approve(loanId);
  return res.status(httpStatus.OK).json({ data: updated });
};

export const disburse = async (req: Request, res: Response) => {
  const loanId = Number(req.params.id);
  const updated = await service.disburse(loanId);
  return res.status(httpStatus.OK).json({ data: updated });
};

export const repay = async (req: Request, res: Response) => {
  const loanId = Number(req.params.id);
  const amount = String(req.body?.amount ?? '0');
  const updated = await service.repay(loanId, amount);
  return res.status(httpStatus.OK).json({ data: updated });
};

export const recalcOverdue = async (_req: Request, res: Response) => {
  const result = await overdue.recalculateOverdueAndPenalties();
  return res.status(httpStatus.OK).json({ data: result });
};

export const runRecurring = async (_req: Request, res: Response) => {
  const result = await recurring.runRecurringCharges();
  return res.status(httpStatus.OK).json({ data: result });
};

export const setMeta = async (req: Request, res: Response) => {
  const loanId = Number(req.params.id);
  const input = req.body as Partial<{ authorizationCode: string; recipientCode: string; email: string }>;
  const loan = await prisma.loan.findUnique({ where: { id: loanId } });
  if (!loan) return res.status(httpStatus.NOT_FOUND).json({ message: 'Loan not found' });
  const nextMeta = { ...(loan.meta as any), ...input };
  const updated = await prisma.loan.update({ where: { id: loanId }, data: { meta: nextMeta as any } });
  return res.status(httpStatus.OK).json({ data: updated });
};
