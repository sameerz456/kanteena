import { env } from './env.js';
// Strict explicit allowlist only (comma-separated CLIENT_URL). In development
// the two standard Vite origins are also explicitly listed.
const explicit = env.clientUrl.split(',').map((s) => s.trim()).filter(Boolean);
const devOrigins = env.nodeEnv === 'production' ? [] : ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:5174', 'http://127.0.0.1:5174'];
export const ALLOWED_ORIGINS = [...new Set([...explicit, ...devOrigins])];
export function isAllowedOrigin(origin) {
  if (!origin) return true;
  return ALLOWED_ORIGINS.includes(origin);
}
export const corsOptions = {
  origin(origin, callback) { callback(null, isAllowedOrigin(origin)); },
  credentials: true,
};
