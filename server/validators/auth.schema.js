import { z } from 'zod';
export const loginSchema=z.object({identifier:z.string().trim().min(1).max(100),password:z.string().min(1).max(200)}).strict();
const strongPassword=z.string().min(8).max(200).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/);
export const patientSignupSchema=z.object({
  role:z.literal('patient'), fullName:z.string().trim().min(2).max(100),
  admissionId:z.string().trim().min(3).max(50), wardNode:z.string().trim().min(2).max(50),
  bedNumber:z.string().trim().min(1).max(20), pin:z.string().regex(/^\d{4,6}$/),
  assignedDoctorId:z.string().regex(/^[0-9a-fA-F]{24}$/)
}).strict();
export const staffSignupSchema=z.object({
  role:z.enum(['doctor','kitchen','admin']), fullName:z.string().trim().min(2).max(100),
  staffId:z.string().trim().min(3).max(50), email:z.string().trim().email().max(200),
  specialization:z.string().trim().max(100).optional(), password:strongPassword
}).strict();
export const signupSchema=z.discriminatedUnion('role',[patientSignupSchema,staffSignupSchema]);
