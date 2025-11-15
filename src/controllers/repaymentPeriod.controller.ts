import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as service from '../services/repaymentPeriod.service';

export const list = async (_req: Request, res: Response) => {
  const items = await service.listActive();
  return res.status(httpStatus.OK).json({ data: items });
};
