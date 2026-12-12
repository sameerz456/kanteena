import { env } from './env.js';

// Allow the configured client URL plus any localhost port in development,
// so Vite falling back to 5174/5175 (when 5173 is busy) does not break login.
export function isAllowedOrigin(origin) {
  if (!origin) return true; // curl / same-origin / server-to-server
  if (origin === env.clientUrl) return true;
  try {
    const { hostname, protocol } = new URL(origin);
    return protocol === 'http:' && (hostname === 'localhost' || hostname === '127.0.0.1');
  } catch {
    return false;
  }
}

export const corsOptions = {
  origin(origin, callback) {
    callback(null, isAllowedOrigin(origin));
  },
  credentials: true,
};
