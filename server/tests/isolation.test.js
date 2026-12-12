import { signupSchema } from '../validators/auth.schema.js';
import { requireRole } from '../middleware/roleMiddleware.js';
function run(mw, req) {
  return new Promise((resolve) => {
    const res = { statusCode: 200, status(c) { this.statusCode = c; return this; }, json(b) { resolve({ status: this.statusCode, body: b }); } };
    mw(req, res, () => resolve({ status: 200, next: true }));
  });
}
describe('database isolation & provisioning', () => {
  test('public signup rejects patient/doctor fields, customer only', () => {
    const base = { fullName: 'A B', email: 'a@b.com', password: 'Pass1234', recoveryPin: '4321' };
    expect(signupSchema.safeParse(base).success).toBe(true);
    for (const extra of [{ role: 'patient' }, { role: 'doctor' }, { admissionId: 'X' }, { registeredByDoctorId: '507f1f77bcf86cd799439011' }])
      expect(signupSchema.safeParse({ ...base, ...extra }).success).toBe(false);
  });
  test('doctor blocked from customer db, customer blocked from doctor routes', async () => {
    const doctorReq = { user: { role: 'doctor' }, auth: { dbScope: 'customer' }, originalUrl: '/api/customer/orders' };
    expect((await run(requireRole('doctor'), doctorReq)).status).toBe(403);
    const custReq = { user: { role: 'customer' }, auth: { dbScope: 'customer' }, originalUrl: '/api/doctor/patients' };
    expect((await run(requireRole('doctor'), custReq)).status).toBe(403);
  });
});
