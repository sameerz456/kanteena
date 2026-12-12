import { jest } from '@jest/globals';
import { hmacHash } from '../utils/encryption.js';

function fakeUser(id, password, recoveryPin) {
  return {
    _id: id, role: 'patient', name: id, loginIdentifier: id, password, isActive: true,
    _recoveryPin: recoveryPin, failedLoginAttempts: 0, lockUntil: null,
    recoveryPinLookupHash: hmacHash('recovery:' + recoveryPin),
    async compareRecoveryPin(c) { return c === this._recoveryPin; },
    async matchPassword(p) { return p === this.password; },
    async recordFailedLogin() {
      this.failedLoginAttempts++;
      if (this.failedLoginAttempts >= 5) this.lockUntil = new Date(Date.now() + 900000);
      await this.save();
    },
    async resetLoginAttempts() { this.failedLoginAttempts = 0; this.lockUntil = null; await this.save(); },
    async save() {
      if (this.recoveryPin) {
        // simulate unique index on recoveryPinLookupHash
        const lookup = hmacHash('recovery:' + this.recoveryPin);
        if (users.some((u) => u !== this && u.recoveryPinLookupHash === lookup)) {
          const e = new Error('duplicate'); e.code = 11000; throw e;
        }
        this._recoveryPin = this.recoveryPin;
        this.recoveryPinLookupHash = lookup;
        this.recoveryPin = undefined;
      }
      return this;
    },
    toJSON() { return { _id: this._id, role: this.role }; },
  };
}
let users = [];
let current;
const chain = (u) => ({ select: () => Promise.resolve(u) });
jest.unstable_mockModule('../models/User.js', () => ({
  default: {
    findOne: (q) => {
      if (q?.recoveryPinLookupHash)
        return chain(users.find((u) => u.recoveryPinLookupHash === q.recoveryPinLookupHash) || null);
      return chain(current);
    },
    findById: () => chain(current),
    isUserLocked: async (u) => Boolean(u.lockUntil && u.lockUntil.getTime() > Date.now()),
  },
}));
const auth = await import('../services/authService.js');

describe('recovery PIN system', () => {
  test('duplicate recovery PINs across two users are rejected', async () => {
    const a = fakeUser('a', 'Pass1234', '111222');
    const b = fakeUser('b', 'Pass1234', '222333');
    users = [a, b]; current = b;
    await expect(auth.changeRecoveryPin(b, 'Pass1234', '111222')).rejects.toThrow(/already in use/);
  });
  test('login with recovery PIN succeeds and locks after 5 wrong attempts', async () => {
    current = fakeUser('p1', '1234', '444555'); users = [current];
    const ok = await auth.loginWithPin('p1', '444555', null);
    expect(ok.accessToken).toBeTruthy();
    for (let i = 0; i < 5; i++)
      await expect(auth.loginWithPin('p1', '000000', null)).rejects.toThrow(/Invalid credentials/);
    await expect(auth.loginWithPin('p1', '444555', null)).rejects.toThrow(/locked/);
  });
  test('recover rotates PIN and rejects reusing old PIN', async () => {
    current = fakeUser('p2', '1234', '444555'); users = [current];
    const r = await auth.recoverPassword({
      identifier: 'p2', currentRecoveryPin: '444555', newPassword: 'NewPass1', newRecoveryPin: '999888',
    });
    expect(r.message).toMatch(/recovered/);
    expect(current.password).toBe('NewPass1');
    expect(current._recoveryPin).toBe('999888');
    await expect(auth.recoverPassword({
      identifier: 'p2', currentRecoveryPin: '444555', newPassword: 'Other123', newRecoveryPin: '777666',
    })).rejects.toThrow(/Invalid Recovery PIN/);
    await expect(auth.recoverPassword({
      identifier: 'p2', currentRecoveryPin: '999888', newPassword: 'Other123', newRecoveryPin: '999888',
    })).rejects.toThrow(/different/);
  });
});
