import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as service from '../services/security.service';

export const setPin = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id as number;
  const { pin } = req.body as { pin: string };
  const data = await service.setTransactionPin(Number(userId), pin);
  return res.status(httpStatus.OK).json({ data });
};

export const verifyPin = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id as number;
  const { pin } = req.body as { pin: string };
  const data = await service.verifyTransactionPin(Number(userId), pin);
  return res.status(httpStatus.OK).json({ data });
};

export const changePassword = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id as number;
  const { oldPassword, newPassword } = req.body as { oldPassword: string; newPassword: string };
  const data = await service.changePassword(Number(userId), oldPassword, newPassword);
  return res.status(httpStatus.OK).json({ data });
};
