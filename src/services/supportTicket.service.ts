import prisma from '../client';
import ApiError from '../utils/ApiError';
import httpStatus from 'http-status';

export async function create(userId: number, subject: string, description: string) {
  return prisma.supportTicket.create({
    data: { userId, subject, description }
  });
}

export async function listMine(userId: number) {
  return prisma.supportTicket.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' }
  });
}

export async function getById(userId: number, ticketId: number) {
  const ticket = await prisma.supportTicket.findFirst({ where: { id: ticketId, userId } });
  if (!ticket) throw new ApiError(httpStatus.NOT_FOUND, 'Ticket not found');
  return ticket;
}

export async function addMessage(userId: number, ticketId: number, message: string) {
  const ticket = await prisma.supportTicket.findFirst({ where: { id: ticketId, userId } });
  if (!ticket) throw new ApiError(httpStatus.NOT_FOUND, 'Ticket not found');
  return prisma.supportMessage.create({ data: { ticketId, authorId: userId, message } });
}

export async function addMessageWithFiles(
  userId: number,
  ticketId: number,
  message: string,
  files: Array<{ filename: string; mimetype: string; size: number; path: string }>
) {
  const ticket = await prisma.supportTicket.findFirst({ where: { id: ticketId, userId } });
  if (!ticket) throw new ApiError(httpStatus.NOT_FOUND, 'Ticket not found');
  return prisma.$transaction(async (tx) => {
    const msg = await tx.supportMessage.create({ data: { ticketId, authorId: userId, message } });
    if (files?.length) {
      await tx.supportAttachment.createMany({
        data: files.map((f) => ({ messageId: msg.id, filename: f.filename, mimeType: f.mimetype, size: f.size, path: f.path }))
      });
    }
    return msg;
  });
}
