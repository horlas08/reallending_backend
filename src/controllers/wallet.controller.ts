import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as service from '../services/wallet.service';

export const getBalance = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id as number;
  const balance = await service.getBalance(Number(userId));
  return res.status(httpStatus.OK).json({ data: { balance } });
};

export const withdraw = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id as number;
  const { amount } = req.body as { amount: string };
  const wd = await service.withdraw(Number(userId), amount);
  return res.status(httpStatus.OK).json({ data: wd });
};
