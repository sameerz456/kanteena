import mongoose from 'mongoose';
import { env } from './env.js';
// Isolated customer database: separate connection if URI given, else useDb on same cluster.
export const customerDb = env.customerMongoUri
  ? mongoose.createConnection(env.customerMongoUri)
  : mongoose.connection.useDb('medibite_customers', { useCache: true });
export async function runInCustomerTransaction(fn) {
  let session;
  try {
    session = await customerDb.startSession();
    let result;
    await session.withTransaction(async () => { result = await fn(session); });
    return result;
  } catch (e) {
    if (/Transaction numbers are only allowed|replica set/i.test(e.message || '')) return fn(null);
    throw e;
  } finally { if (session) await session.endSession().catch(() => {}); }
}
