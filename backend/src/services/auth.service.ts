import type { LoginInput } from '@saletrack/contracts';
import { prisma } from '../config/prisma.js';
import { unauthorized } from '../utils/errors.js';
import { performDummyPasswordCheck, verifyPassword } from '../utils/password.js';
import { createSessionToken, hashSessionToken } from '../utils/session.js';
import { env } from '../config/env.js';

const publicUserSelect = {
  email: true,
  id: true,
  name: true,
  role: true,
  saleId: true,
} as const;

export const authService = {
  async login(input: LoginInput) {
    const userWithPassword = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (!userWithPassword) {
      await performDummyPasswordCheck(input.password);
      throw unauthorized('Email or password is incorrect');
    }

    const passwordMatches = await verifyPassword(input.password, userWithPassword.passwordHash);
    if (!passwordMatches || !userWithPassword.isActive) {
      throw unauthorized('Email or password is incorrect');
    }

    const token = createSessionToken();
    const expiresAt = new Date(Date.now() + env.SESSION_TTL_HOURS * 60 * 60 * 1000);

    const [, , user] = await prisma.$transaction([
      prisma.session.deleteMany({ where: { expiresAt: { lte: new Date() } } }),
      prisma.session.create({
        data: {
          expiresAt,
          tokenHash: hashSessionToken(token),
          userId: userWithPassword.id,
        },
      }),
      prisma.user.findUniqueOrThrow({
        select: publicUserSelect,
        where: { id: userWithPassword.id },
      }),
    ]);

    return { token, user };
  },

  async authenticate(token: string) {
    const tokenHash = hashSessionToken(token);
    const session = await prisma.session.findUnique({
      include: { user: { select: { ...publicUserSelect, isActive: true } } },
      where: { tokenHash },
    });

    if (!session || session.expiresAt <= new Date() || !session.user.isActive) {
      if (session) {
        await prisma.session.delete({ where: { id: session.id } });
      }
      throw unauthorized();
    }

    return {
      tokenHash,
      user: {
        email: session.user.email,
        id: session.user.id,
        name: session.user.name,
        role: session.user.role,
        saleId: session.user.saleId,
      },
    };
  },

  logout: (tokenHash: string) => prisma.session.deleteMany({ where: { tokenHash } }),
};
