import crypto from 'crypto';
import { jest } from '@jest/globals';

// In-memory fake user document exercising User.save() semantics
function fakeUser(role, password) {
  return {
    _id: role + '-id', role, name: role, loginIdentifier: role, email: role + '@x.local',
    password, isActive: true, resetTokenHash: null, resetTokenExpires: null, resetAttempts: 0,
    failedLoginAttempts: 0, saved: 0,
    async matchPassword(p) { return p === this.password; },
    async save() {
      this.saved++;
      // mimic pre-save hook: password change clears reset/lockout fields
      if (this._pwChanged) { this.resetTokenHash = null; this.resetTokenExpires = null; this.resetAttempts = 0; this.failedLoginAttempts = 0; }
      return this;
    },
    toJSON() { return { _id: this._id, role: this.role }; },
  };
}
let current;
const chain = (u) => ({ select: () => Promise.resolve(u) });
jest.unstable_mockModule('../models/User.js', () => ({
  default: {
    findOne: () => chain(current),
    findById: () => chain(current),
    findByLoginIdentifier: async () => null,
  },
}));
const auth = await import('../services/authService.js');
const sha256 = (v) => crypto.createHash('sha256').update(String(v)).digest('hex');

describe('password recovery & change', () => {
  test('forgot generates hashed code and reset via save()', async () => {
    current = fakeUser('patient', '1234');
    const logs = [];
    const orig = console.log; console.log = (...a) => logs.push(a.join(' '));
    const r = await auth.forgotPassword('ADM-1');
    console.log = orig;
    expect(r.message).toMatch(/If an account matches/);
    expect(current.resetTokenHash).toMatch(/^[0-9a-f]{64}$/);
    const code = logs.join(' ').match(/Code: (\d{6})/)[1];
    expect(current.resetTokenHash).toBe(sha256(code));
    current._pwChanged = true;
    const res = await auth.resetPassword('ADM-1', code, '567890');
    expect(res.message).toMatch(/reset successful/);
    expect(current.password).toBe('567890');
    expect(current.resetTokenHash).toBeNull();
  });
  test('wrong/expired codes fail and lock after 5 attempts', async () => {
    current = fakeUser('patient', '1234');
    current.resetTokenHash = sha256('111111');
    current.resetTokenExpires = new Date(Date.now() + 60000);
    for (let i = 0; i < 5; i++)
      await expect(auth.resetPassword('ADM-1', '000000', '567890')).rejects.toThrow(/Invalid or expired/);
    await expect(auth.resetPassword('ADM-1', '111111', '567890')).rejects.toThrow(/Too many|Invalid/);
    current = fakeUser('patient', '1234');
    current.resetTokenHash = sha256('111111');
    current.resetTokenExpires = new Date(Date.now() - 1000);
    await expect(auth.resetPassword('ADM-1', '111111', '567890')).rejects.toThrow(/expired/);
  });
  test('change password works for patient and doctor', async () => {
    for (const role of ['patient', 'doctor']) {
      current = fakeUser(role, role === 'patient' ? '1234' : 'Password1');
      const r = await auth.changePassword(current, current.password, 'NewPass123', null, null);
      expect(r.success).toBe(true);
      expect(r.accessToken).toBeTruthy();
      expect(current.password).toBe('NewPass123');
    }
  });
});
