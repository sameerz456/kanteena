import { z } from 'zod';
export const loginSchema=z.object({identifier:z.string().trim().min(1).max(100),password:z.string().min(1).max(200)}).strict();
