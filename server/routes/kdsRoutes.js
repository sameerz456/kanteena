import { Router } from 'express';
import * as c from '../controllers/kdsController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
const r=Router();
r.get('/queue',requireAuth,requireRole('kitchen','admin','doctor'),c.queue);
r.get('/route',requireAuth,requireRole('kitchen','admin'),c.route);
export default r;
