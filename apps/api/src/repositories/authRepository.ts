import { prisma } from '../config/prisma.js';

export class AuthRepository {
  findUserByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }

  upsertUser(email: string, passwordHash: string) {
    return prisma.user.upsert({
      where: { email },
      update: {},
      create: { email, passwordHash },
    });
  }

  createSession(userId: string, tokenHash: string, expiresAt: Date) {
    return prisma.session.create({
      data: { userId, tokenHash, expiresAt },
    });
  }

  findSession(tokenHash: string) {
    return prisma.session.findUnique({
      where: { tokenHash },
      include: { user: true },
    });
  }

  deleteSession(tokenHash: string) {
    return prisma.session.deleteMany({ where: { tokenHash } });
  }
}
