export type AppEnv = {
  port: number;
  webOrigin: string;
  sessionSecret: string;
  adminEmail: string;
  adminPassword: string;
};

export function loadEnv(): AppEnv {
  return {
    port: Number(process.env.PORT ?? 3001),
    webOrigin: process.env.WEB_ORIGIN ?? 'http://localhost:5173',
    sessionSecret: process.env.SESSION_SECRET ?? 'dev-session-secret',
    adminEmail: process.env.ADMIN_EMAIL ?? 'admin@example.com',
    adminPassword: process.env.ADMIN_PASSWORD ?? 'password',
  };
}
