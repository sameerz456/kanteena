import { z } from 'zod';
export const createOrderSchema=z.object({
  orderType:z.enum(['pickup','delivery']),
  destinationNode:z.string().optional(),
  items:z.array(z.object({menuItemId:z.string().regex(/^[0-9a-fA-F]{24}$/),quantity:z.number().int().min(1).max(10)}).strict()).min(1).max(20),
  idempotencyKey:z.string().max(100).optional()
}).strict();
export const updateStatusSchema=z.object({nextStatus:z.enum(['Queued','Preparing','DietVerified','Ready','OutForDelivery','Delivered','TrayCleared','Completed','Rejected','Cancelled'])}).strict();

export const handoverSchema=z.object({code:z.string().trim().length(6)}).strict();
export const clearTraySchema=z.object({consumptionPercent:z.union([z.literal(0),z.literal(25),z.literal(50),z.literal(75),z.literal(100)])}).strict();
