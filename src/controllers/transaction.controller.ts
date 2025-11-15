import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as service from '../services/transaction.service';

export const listMe = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  const items = await service.listForUser(Number(userId));
  return res.status(httpStatus.OK).json({ data: items });
};

export const listAdmin = async (req: Request, res: Response) => {
  const { userId, loanId, status, type } = req.query;
  const items = await service.listAdmin({
    userId: userId ? Number(userId) : undefined,
    loanId: loanId ? Number(loanId) : undefined,
    status: status as string | undefined,
    type: type as string | undefined
  });
  return res.status(httpStatus.OK).json({ data: items });
};
