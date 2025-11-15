import prisma from '../client';
import * as youverify from './integrations/youverify';

export type KycSubmitInput = {
  bvn?: string;
  nin?: string;
  phone?: string;
  address?: string;
  idType?: string;
  idNumber?: string;
  idDocumentUrl?: string;
};

export async function getOrCreate(userId: number) {
  let kyc = await prisma.kyc.findUnique({ where: { userId } });
  if (!kyc) {
    kyc = await prisma.kyc.create({ data: { userId, status: 'PENDING' } });
  }
  return kyc;
}

export async function submit(userId: number, input: KycSubmitInput) {
  const existing = await getOrCreate(userId);
  return prisma.kyc.update({
    where: { id: existing.id },
    data: {
      ...('bvn' in input ? { bvn: input.bvn ?? null } : {}),
      ...('nin' in input ? { nin: input.nin ?? null } : {}),
      ...('phone' in input ? { phone: input.phone ?? null } : {}),
      ...('address' in input ? { address: input.address ?? null } : {}),
      ...('idType' in input ? { idType: input.idType ?? null } : {}),
      ...('idNumber' in input ? { idNumber: input.idNumber ?? null } : {}),
      ...('idDocumentUrl' in input ? { idDocumentUrl: input.idDocumentUrl ?? null } : {}),
      status: 'UNDER_REVIEW'
    }
  });
}

export async function verifyBVN(userId: number, bvn: string) {
  const result = await youverify.verifyBVN(bvn);
  const status = result?.valid ? 'UNDER_REVIEW' : 'PENDING';
  await prisma.kyc.update({ where: { userId }, data: { bvn, status } });
  return result;
}

export async function verifyNIN(userId: number, nin: string) {
  const result = await youverify.verifyNIN(nin);
  const status = result?.valid ? 'UNDER_REVIEW' : 'PENDING';
  await prisma.kyc.update({ where: { userId }, data: { nin, status } });
  return result;
}

export async function verifyPhone(userId: number, phone: string) {
  const result = await youverify.verifyPhone(phone);
  const status = result?.valid ? 'UNDER_REVIEW' : 'PENDING';
  await prisma.kyc.update({ where: { userId }, data: { phone, status } });
  return result;
}

export async function verifyAddress(userId: number, address: string) {
  const result = await youverify.verifyAddress(address);
  const status = result?.valid ? 'UNDER_REVIEW' : 'PENDING';
  await prisma.kyc.update({ where: { userId }, data: { address, status } });
  return result;
}

export async function uploadId(
  userId: number,
  input: { idType: string; idNumber: string; idDocumentUrl: string }
) {
  return prisma.kyc.update({
    where: { userId },
    data: {
      idType: input.idType,
      idNumber: input.idNumber,
      idDocumentUrl: input.idDocumentUrl,
      status: 'UNDER_REVIEW'
    }
  });
}
