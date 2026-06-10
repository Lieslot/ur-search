import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { z } from 'zod';
import type { Context } from 'hono';
import type { AppEnv } from '../config/env.js';
import { AuthService } from '../services/authService.js';
import { badRequest, unauthorized } from '../utils/http.js';

const SESSION_COOKIE = 'ur_session';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export class AuthController {
  private readonly authService: AuthService;

  constructor(env: AppEnv) {
    this.authService = new AuthService(env);
  }

  login = async (c: Context) => {
    const body = await c.req.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) return badRequest(c, '로그인 정보가 올바르지 않습니다.');

    const result = await this.authService.login(parsed.data.email, parsed.data.password);
    if (!result) return unauthorized(c);

    setCookie(c, SESSION_COOKIE, result.token, {
      httpOnly: true,
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production',
      expires: result.expiresAt,
      path: '/',
    });

    return c.json({ user: result.user });
  };

  logout = async (c: Context) => {
    await this.authService.logout(getCookie(c, SESSION_COOKIE));
    deleteCookie(c, SESSION_COOKIE, { path: '/' });
    return c.json({ ok: true });
  };

  me = async (c: Context) => {
    const user = await this.authService.resolveSession(getCookie(c, SESSION_COOKIE));
    return c.json({ user });
  };

  requireAuth = async (c: Context, next: () => Promise<void>) => {
    const user = await this.authService.resolveSession(getCookie(c, SESSION_COOKIE));
    if (!user) {
      return unauthorized(c);
    }
    c.set('user', user);
    await next();
  };

  ensureAdminUser() {
    return this.authService.ensureAdminUser();
  }
}
