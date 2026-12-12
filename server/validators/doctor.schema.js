import { z } from 'zod';
export const dietProfileSchema=z.object({
  dietType:z.enum(['Regular','Diabetic / Low-Sugar','Low-Sodium / Cardiac','Liquid / Soft Post-Op','High-Protein']),
  restrictions:z.array(z.string()).default([]), forbiddenAllergens:z.array(z.string()).default([]),
  allowedTextures:z.array(z.enum(['liquid','soft','regular'])).default(['liquid','soft','regular']),
  maxSugar:z.number().min(0), maxSodium:z.number().min(0), maxCalories:z.number().min(0),
  targetVector:z.object({calories:z.number().min(0),protein:z.number().min(0),sugar:z.number().min(0),sodium:z.number().min(0)}),
  clinicalNotes:z.string().max(500).optional()
});
export const approvalSchema=z.object({decision:z.enum(['approve','reject']),reason:z.string().max(500).optional()});
