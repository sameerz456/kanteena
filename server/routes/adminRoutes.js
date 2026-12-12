import { Router } from 'express';
import * as c from '../controllers/kdsController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
const r=Router();
r.get('/users',requireAuth,requireRole('admin'),c.adminUsers);
export default r;
