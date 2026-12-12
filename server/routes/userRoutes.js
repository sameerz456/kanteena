import { Router } from 'express';
import User from '../models/User.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { encrypt, decrypt } from '../utils/encryption.js';
import { uploadValidator } from '../middleware/uploadValidator.js';
import { httpError } from '../constants/errorCodes.js';
const r = Router();
r.use(requireAuth);
r.route('/me/avatar').post(uploadValidator, async (req, res, next) => {
  try {
    if (!req.validatedImage) throw httpError(400, 'VALIDATION_ERROR', 'photoDataUrl required');
    const user = await User.findById(req.user._id).select('+avatarEncrypted +avatarMime');
    user.avatarEncrypted = encrypt(req.body.photoDataUrl);
    user.avatarMime = req.validatedImage.mime;
    await user.save();
    res.json({ success: true });
  } catch (e) { next(e); }
});
r.get('/:id/avatar', async (req, res, next) => {
  try {
    const target = await User.findById(req.params.id).select('+avatarEncrypted +avatarMime');
    if (!target?.avatarEncrypted) throw httpError(404, 'NOT_FOUND', 'No avatar');
    const self = String(req.user._id) === String(target._id);
    const assignedDoctor = req.user.role === 'doctor' && String(target.assignedDoctorId) === String(req.user._id);
    const patientOfDoctor = req.user.role === 'patient' && String(req.user.assignedDoctorId) === String(target._id);
    if (!self && !assignedDoctor && !patientOfDoctor && req.user.role !== 'admin')
      throw httpError(403, 'FORBIDDEN', 'Avatar access denied');
    const dataUrl = decrypt(target.avatarEncrypted);
    const buffer = Buffer.from(dataUrl.split(',')[1], 'base64');
    res.setHeader('Content-Type', target.avatarMime || 'image/jpeg');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, no-store');
    res.send(buffer);
  } catch (e) { next(e); }
});
export default r;
