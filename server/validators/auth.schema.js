import { z } from 'zod';
export const loginSchema=z.object({identifier:z.string().trim().min(1).max(100),password:z.string().min(1).max(200)}).strict();
const strongPassword=z.string().min(8).max(200).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/);
export const patientSignupSchema=z.object({
  role:z.literal('patient'), fullName:z.string().trim().min(2).max(100),
  admissionId:z.string().trim().min(3).max(50), wardNode:z.string().trim().min(2).max(50),
  bedNumber:z.string().trim().min(1).max(20), pin:z.string().regex(/^\d{4,6}$/),
  assignedDoctorId:z.string().regex(/^[0-9a-fA-F]{24}$/), recoveryPin:z.string().regex(/^\d{4,6}$/,'Recovery PIN must be 4 to 6 digits')
}).strict();
export const visitorSignupSchema=z.object({
  role:z.literal('visitor'), fullName:z.string().trim().min(2).max(100),
  email:z.string().trim().email().max(200), password:strongPassword, recoveryPin:z.string().regex(/^\d{4,6}$/,'Recovery PIN must be 4 to 6 digits')
}).strict();
// Staff (doctor/kitchen/admin) self-signup is forbidden; admin creates them.
export const signupSchema=z.discriminatedUnion('role',[patientSignupSchema,visitorSignupSchema]);
export const changePasswordSchema=z.object({currentPassword:z.string().min(4).max(200),newPassword:z.string().min(6).max(200)}).strict();
export const forgotPasswordSchema=z.object({identifier:z.string().trim().min(2).max(120)}).strict();
export const resetPasswordSchema=z.object({identifier:z.string().trim().min(2).max(120),resetCode:z.string().length(6),newPassword:z.string().min(6).max(200)}).strict();
export const adminResetPasswordSchema=z.object({newPassword:z.string().min(6).max(200)}).strict();
export const staffCreateSchema=z.object({
  role:z.enum(['doctor','kitchen','admin']), fullName:z.string().trim().min(2).max(100),
  staffId:z.string().trim().min(3).max(50), email:z.string().trim().email().max(200),
  specialization:z.string().trim().max(100).optional(), password:strongPassword, recoveryPin:z.string().regex(/^\d{4,6}$/,'Recovery PIN must be 4 to 6 digits')
}).strict();
export const adminCreateStaffSchema=staffCreateSchema;
export const loginWithPinSchema=z.object({identifier:z.string().trim().min(2).max(120),recoveryPin:z.string().regex(/^\d{4,6}$/)}).strict();
export const recoverPasswordSchema=z.object({identifier:z.string().trim().min(2).max(120),recoveryPin:z.string().regex(/^\d{4,6}$/),newPassword:z.string().min(6).max(200)}).strict();
export const changeRecoveryPinSchema=z.object({currentPassword:z.string().min(4).max(200),newRecoveryPin:z.string().regex(/^\d{4,6}$/)}).strict();
export const setRecoveryPinSchema=z.object({currentPassword:z.string().min(4).max(200),recoveryPin:z.string().regex(/^\d{4,6}$/)}).strict();
