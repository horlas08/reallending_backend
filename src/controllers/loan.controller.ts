import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as loanService from '../services/loan.service';

export const listMe = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  const items = await loanService.listMyLoans(Number(userId));
  return res.status(httpStatus.OK).json({ data: items });
};

export const apply = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  const loan = await loanService.apply(Number(userId), req.body);
  return res.status(httpStatus.CREATED).json({ data: loan });
};
