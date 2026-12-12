// In-memory access-token denylist (until JWT expiry). Single-instance;
// swap for Redis/shared store when scaling horizontally.
const denied = new Map(); // jti -> exp (epoch seconds)
export function revokeToken(jti, exp) {
  if (!jti) return;
  denied.set(jti, exp || Math.floor(Date.now() / 1000) + 15 * 60);
}
export function isTokenRevoked(jti) {
  if (!jti || !denied.has(jti)) return false;
  if (denied.get(jti) <= Math.floor(Date.now() / 1000)) { denied.delete(jti); return false; }
  return true;
}
