import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as creditReportService from '../services/creditReport.service';

export const latestMe = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  const report = await creditReportService.getLatest(Number(userId));
  return res.status(httpStatus.OK).json({ data: report });
};

export const runMe = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  const report = await creditReportService.runCheck(Number(userId), req.body);
  return res.status(httpStatus.OK).json({ data: report });
};
