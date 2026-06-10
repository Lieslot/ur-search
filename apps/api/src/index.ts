import { serve } from '@hono/node-server';
import { cors } from 'hono/cors';
import { Hono } from 'hono';
import { loadEnv } from './config/env.js';
import { prisma } from './config/prisma.js';
import { AdminController } from './controllers/adminController.js';
import { AuthController } from './controllers/authController.js';
import { FilterOptionsController } from './controllers/filterOptionsController.js';
import { MapSearchController } from './controllers/mapSearchController.js';
import { SyncService } from './services/syncService.js';

const env = loadEnv();
const app = new Hono();
const authController = new AuthController(env);
const syncService = new SyncService();
const adminController = new AdminController(syncService);
const mapSearchController = new MapSearchController();
const filterOptionsController = new FilterOptionsController();

app.use(
  '*',
  cors({
    origin: env.webOrigin,
    credentials: true,
  }),
);

app.get('/health', (c) => c.json({ ok: true }));
app.post('/api/auth/login', authController.login);
app.post('/api/auth/logout', authController.logout);
app.get('/api/auth/me', authController.me);
app.get('/api/map-search', authController.requireAuth, mapSearchController.search);
app.get('/api/filter-options', authController.requireAuth, filterOptionsController.getOptions);
app.post('/api/admin/sync', authController.requireAuth, adminController.sync);
app.get('/api/admin/sync/status', authController.requireAuth, adminController.syncStatus);

await authController.ensureAdminUser();
syncService.startScheduler();

serve(
  {
    fetch: app.fetch,
    port: env.port,
  },
  (info) => {
    console.log(`API listening on http://localhost:${info.port}`);
  },
);

process.on('SIGINT', () => {
  void prisma.$disconnect().finally(() => process.exit(0));
});
