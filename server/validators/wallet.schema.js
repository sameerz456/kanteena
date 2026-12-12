import { z } from 'zod';
export const topupSchema=z.object({userId:z.string().regex(/^[0-9a-fA-F]{24}$/),amount:z.number().min(1).max(100000),remarks:z.string().max(200).optional()}).strict();
export const checkoutSchema=z.object({amount:z.number().min(1).max(100000),channel:z.enum(['esewa_sandbox','khalti_sandbox']),sandboxTxnId:z.string().regex(/^[A-Z0-9]{8,}$/)}).strict();
