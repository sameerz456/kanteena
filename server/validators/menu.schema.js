import { z } from 'zod';
const nutrition=z.object({calories:z.number().min(0),protein:z.number().min(0),sugar:z.number().min(0),sodium:z.number().min(0)}).strict();
export const createMenuSchema=z.object({
  name:z.string().trim().min(2).max(100), description:z.string().max(500).optional().default(''),
  category:z.enum(['Breakfast','Main Course','Therapeutic / Diet','Beverages','Snacks','Nepali Thali','Nepali Snacks','Nepali Main','Dessert','Drinks']),
  price:z.number().min(0), prepTimeMins:z.number().int().min(1).max(120), stockCount:z.number().int().min(0),
  texture:z.enum(['liquid','soft','regular']), nutritionVector:nutrition,
  tags:z.array(z.string()).default([]), allergens:z.array(z.string()).default([]),
  isAvailable:z.boolean().optional(), imageUrl:z.string().max(500).nullable().optional(), photoDataUrl:z.string().max(400000).optional()
}).strict();
export const updateMenuSchema=createMenuSchema.partial().strict();
