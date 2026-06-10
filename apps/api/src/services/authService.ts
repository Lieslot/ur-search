import type { AppEnv } from '../config/env.js';
import { AuthRepository } from '../repositories/authRepository.js';
import { createSessionToken, hashPassword, hashToken, verifyPassword } from '../utils/crypto.js';

const SESSION_DAYS = 30;

export class AuthService {
  constructor(
    private readonly env: AppEnv,
    private readonly authRepository = new AuthRepository(),
  ) {}

  async ensureAdminUser() {
    const existing = await this.authRepository.findUserByEmail(this.env.adminEmail);
    if (existing) return existing;
    return this.authRepository.upsertUser(this.env.adminEmail, hashPassword(this.env.adminPassword));
  }

  async login(email: string, password: string) {
    const user = await this.authRepository.findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return null;
    }

    const token = createSessionToken();
    const tokenHash = hashToken(token, this.env.sessionSecret);
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
    await this.authRepository.createSession(user.id, tokenHash, expiresAt);
    return {
      token,
      expiresAt,
      user: {
        id: user.id,
        email: user.email,
      },
    };
  }

  async resolveSession(token: string | undefined) {
    if (!token) return null;
    const tokenHash = hashToken(token, this.env.sessionSecret);
    const session = await this.authRepository.findSession(tokenHash);
    if (!session || session.expiresAt < new Date()) return null;
    return {
      id: session.user.id,
      email: session.user.email,
    };
  }

  async logout(token: string | undefined) {
    if (!token) return;
    await this.authRepository.deleteSession(hashToken(token, this.env.sessionSecret));
  }
}
