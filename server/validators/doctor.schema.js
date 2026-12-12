import { z } from 'zod';
export const dietProfileSchema=z.object({
  dietType:z.enum(['Regular','Diabetic / Low-Sugar','Low-Sodium / Cardiac','Liquid / Soft Post-Op','High-Protein']),
  restrictions:z.array(z.string()).default([]), forbiddenAllergens:z.array(z.string()).default([]),
  allowedTextures:z.array(z.enum(['liquid','soft','regular'])).default(['liquid','soft','regular']),
  maxSugar:z.number().min(0), maxSodium:z.number().min(0), maxCalories:z.number().min(0),
  targetVector:z.object({calories:z.number().min(0),protein:z.number().min(0),sugar:z.number().min(0),sodium:z.number().min(0)}).strict(),
  clinicalNotes:z.string().max(500).optional(), medications:z.array(z.string().max(80)).default([]), isNPO:z.boolean().default(false), npoReason:z.string().max(500).optional()
}).strict();
export const approvalSchema=z.object({decision:z.enum(['approve','reject']),reason:z.string().max(500).optional()}).strict();
export const createPatientSchema=z.object({
  fullName:z.string().trim().min(2).max(100), admissionId:z.string().trim().min(3).max(50),
  wardNode:z.string().trim().min(2).max(50), bedNumber:z.string().trim().min(1).max(20),
  pin:z.string().regex(/^\d{4,6}$/), recoveryPin:z.string().regex(/^\d{6}$/).optional()
}).strict();
export const createPatientFullSchema=z.object({
  fullName:z.string().trim().min(2).max(100), admissionId:z.string().trim().min(3).max(50),
  wardNode:z.string().trim().min(2).max(50), bedNumber:z.string().trim().min(1).max(20),
  password:z.string().min(4).max(200).optional(), pin:z.string().regex(/^\d{4,6}$/).optional(),
  recoveryPin:z.string().regex(/^\d{4,6}$/),
  diagnosis:z.string().trim().max(500).optional(),
  dietType:z.enum(['Regular','Diabetic / Low-Sugar','Low-Sodium / Cardiac','Liquid / Soft Post-Op','High-Protein']).default('Regular'),
  allergies:z.array(z.string()).default([]),
  allowedTextures:z.array(z.enum(['liquid','soft','regular'])).default(['liquid','soft','regular']),
  blockedTags:z.array(z.string()).default([]), restrictions:z.array(z.string()).default([]),
  maxCalories:z.number().min(0).default(99999), maxSugar:z.number().min(0).default(9999), maxSodium:z.number().min(0).default(99999),
  recommendedMenuIds:z.array(z.string().regex(/^[0-9a-fA-F]{24}$/)).default([]),
  whatToEatNotes:z.string().max(1000).optional(), medications:z.array(z.string()).default([])
}).strict().refine(d=>d.password||d.pin,{message:'password or pin required'});
