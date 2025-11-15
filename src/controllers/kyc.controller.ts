import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as kycService from '../services/kyc.service';

export const getStatus = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id || Number(req.params.userId);
  const kyc = await kycService.getOrCreate(userId);
  return res.status(httpStatus.OK).json({ data: kyc });
};

export const submit = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id || Number(req.params.userId);
  const kyc = await kycService.submit(userId, req.body);
  return res.status(httpStatus.OK).json({ data: kyc });
};

export const verifyBVN = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  const { bvn } = req.body as { bvn: string };
  const result = await kycService.verifyBVN(userId, bvn);
  return res.status(httpStatus.OK).json({ data: result });
};

export const verifyNIN = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  const { nin } = req.body as { nin: string };
  const result = await kycService.verifyNIN(userId, nin);
  return res.status(httpStatus.OK).json({ data: result });
};

export const verifyPhone = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  const { phone } = req.body as { phone: string };
  const result = await kycService.verifyPhone(userId, phone);
  return res.status(httpStatus.OK).json({ data: result });
};

export const verifyAddress = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  const { address } = req.body as { address: string };
  const result = await kycService.verifyAddress(userId, address);
  return res.status(httpStatus.OK).json({ data: result });
};

export const uploadId = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  const { idType, idNumber, idDocumentUrl } = req.body as {
    idType: string;
    idNumber: string;
    idDocumentUrl: string;
  };
  const kyc = await kycService.uploadId(userId, { idType, idNumber, idDocumentUrl });
  return res.status(httpStatus.OK).json({ data: kyc });
};
