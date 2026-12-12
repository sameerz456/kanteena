import { signupSchema } from '../validators/auth.schema.js';
import { assertDishAllowed } from '../services/dietGuard.js';

describe('strict role provisioning', () => {
  test('public signup rejects patient/doctor and extra fields', () => {
    const base = { fullName: 'A B', email: 'a@b.com', password: 'Pass1234', recoveryPin: '4321' };
    expect(signupSchema.safeParse(base).success).toBe(true);
    expect(signupSchema.safeParse({ ...base, role: 'patient' }).success).toBe(false);
    expect(signupSchema.safeParse({ ...base, role: 'doctor' }).success).toBe(false);
    expect(signupSchema.safeParse({ ...base, admissionId: 'ADM-1' }).success).toBe(false);
    expect(signupSchema.safeParse({ ...base, assignedDoctorId: '507f1f77bcf86cd799439011' }).success).toBe(false);
  });
  test('visitor unrestricted, patient restrictions enforced', () => {
    const visitor = { role: 'visitor', assignedDoctorId: null, dietProfile: { restrictions: [], forbiddenAllergens: [], allowedTextures: ['liquid', 'soft', 'regular'], maxSugar: 9999, maxSodium: 99999, maxCalories: 99999, isNPO: false } };
    const jamun = { name: 'Gulab Jamun', texture: 'soft', tags: ['high_sugar', 'fried'], allergens: ['dairy'], nutritionVector: { calories: 350, protein: 4, sugar: 38, sodium: 110 } };
    expect(assertDishAllowed(visitor, jamun).allowed).toBe(true);
    const patient = { role: 'patient', assignedDoctorId: 'doc1', dietProfile: { restrictions: ['high_sugar', 'fried'], forbiddenAllergens: [], allowedTextures: ['soft', 'regular'], maxSugar: 6, maxSodium: 600, maxCalories: 600, isNPO: false } };
    expect(() => assertDishAllowed(patient, jamun)).toThrow(/Diet violation|Restricted/);
  });
});
