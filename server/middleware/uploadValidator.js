// $0-cost upload validation: size cap + raw magic bytes (no paid storage).
export function validateImageDataUrl(dataUrl, maxBytes = 250 * 1024) {
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
  if (!match) { const e = new Error('Invalid image data'); e.statusCode = 400; e.code = 'VALIDATION_ERROR'; throw e; }
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > maxBytes) { const e = new Error('Image exceeds 250 KB'); e.statusCode = 413; e.code = 'PAYLOAD_TOO_LARGE'; throw e; }
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  const isWebp = buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  if (!isJpeg && !isPng && !isWebp) { const e = new Error('Magic bytes do not match JPEG/PNG/WebP'); e.statusCode = 400; e.code = 'VALIDATION_ERROR'; throw e; }
  return { buffer, ext: isJpeg ? 'jpg' : isPng ? 'png' : 'webp', mime: isJpeg ? 'image/jpeg' : isPng ? 'image/png' : 'image/webp' };
}
export function uploadValidator(req, res, next) {
  try { if (req.body?.photoDataUrl) req.validatedImage = validateImageDataUrl(req.body.photoDataUrl); next(); }
  catch (e) { res.status(e.statusCode || 400).json({ error: e.message, code: e.code || 'VALIDATION_ERROR' }); }
}
