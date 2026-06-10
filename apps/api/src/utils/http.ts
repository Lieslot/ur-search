import type { Context } from 'hono';

export function badRequest(c: Context, message: string) {
  return c.json({ error: { code: 'BAD_REQUEST', message, status: 400 } }, 400);
}

export function unauthorized(c: Context) {
  return c.json({ error: { code: 'UNAUTHORIZED', message: '로그인이 필요합니다.', status: 401 } }, 401);
}

export function serverError(c: Context, message = '서버 오류가 발생했습니다.') {
  return c.json({ error: { code: 'SERVER_ERROR', message, status: 500 } }, 500);
}
