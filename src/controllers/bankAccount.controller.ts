import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as service from '../services/bankAccount.service';

export const upsert = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id as number;
  const { accountNumber, bankCode } = req.body as { accountNumber: string; bankCode: string };
  const data = await service.setOrUpdate(Number(userId), accountNumber, bankCode);
  return res.status(httpStatus.OK).json({ data });
};
