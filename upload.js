// backend/routes/upload.js
// Subida a Cloudinary → devuelve URL pública directa

import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function uploadToUrl(req, res) {
  if (!req.file) return res.status(400).json({ error: 'No se recibió ningún archivo.' });

  const requiredEnvs = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'];
  const missing = requiredEnvs.filter(k => !process.env[k]);
  if (missing.length) {
    return res.status(500).json({
      error: `Cloudinary no configurado. Añade al .env: ${missing.join(', ')}`,
    });
  }

  try {
    // Buffer → base64 data URL para upload
    const b64 = req.file.buffer.toString('base64');
    const dataUri = `data:${req.file.mimetype};base64,${b64}`;

    const result = await cloudinary.uploader.upload(dataUri, {
      folder: 'pixelforge',
      resource_type: 'image',
      // Auto-format y auto-quality para optimización en CDN
      transformation: [{ fetch_format: 'auto', quality: 'auto' }],
    });

    res.json({
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      bytes: result.bytes,
    });

  } catch (err) {
    console.error('[upload-url]', err.message);
    res.status(500).json({ error: `Error al subir a Cloudinary: ${err.message}` });
  }
}
