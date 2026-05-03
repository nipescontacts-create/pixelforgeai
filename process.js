// backend/routes/process.js
// Procesamiento de imágenes con Sharp + integración remove.bg

import sharp from 'sharp';
import fetch from 'node-fetch';
import FormData from 'form-data';

export async function processImage(req, res) {
  if (!req.file) return res.status(400).json({ error: 'No se recibió ningún archivo.' });

  let tool, settings;
  try {
    tool = req.body.tool;
    settings = JSON.parse(req.body.settings || '{}');
  } catch {
    return res.status(400).json({ error: 'Parámetros inválidos.' });
  }

  try {
    let outputBuffer;
    let contentType = 'image/png';

    switch (tool) {
      case 'remove-bg':
        ({ buffer: outputBuffer, contentType } = await removeBg(req.file.buffer));
        break;

      case 'convert':
        ({ buffer: outputBuffer, contentType } = await convertFormat(req.file.buffer, settings.format || 'png'));
        break;

      case 'compress':
        ({ buffer: outputBuffer, contentType } = await compressImage(req.file.buffer, settings.quality || 85));
        break;

      case 'resize':
        ({ buffer: outputBuffer, contentType } = await resizeImage(req.file.buffer, {
          width: settings.width ? parseInt(settings.width) : null,
          height: settings.height ? parseInt(settings.height) : null,
          maintainAspect: settings.maintainAspect !== false,
        }));
        break;

      case 'adjust':
        ({ buffer: outputBuffer, contentType } = await adjustImage(req.file.buffer, {
          brightness: settings.brightness || 0,
          contrast: settings.contrast || 0,
          saturation: settings.saturation || 0,
        }));
        break;

      default:
        return res.status(400).json({ error: `Herramienta desconocida: ${tool}` });
    }

    res.set('Content-Type', contentType);
    res.set('Content-Disposition', 'inline');
    res.send(outputBuffer);

  } catch (err) {
    console.error(`[process/${tool}]`, err.message);
    res.status(500).json({ error: `Error procesando imagen: ${err.message}` });
  }
}

// ─── Tool implementations ─────────────────────────────────────────────────────

async function removeBg(buffer) {
  const apiKey = process.env.REMOVE_BG_API_KEY;
  if (!apiKey) throw new Error('remove.bg API key no configurada. Añade REMOVE_BG_API_KEY al .env');

  const form = new FormData();
  form.append('image_file', buffer, { filename: 'image.png', contentType: 'image/png' });
  form.append('size', 'auto');

  const res = await fetch('https://api.remove.bg/v1.0/removebg', {
    method: 'POST',
    headers: { 'X-Api-Key': apiKey, ...form.getHeaders() },
    body: form,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.errors?.[0]?.title || `remove.bg error: ${res.status}`);
  }

  const resultBuffer = Buffer.from(await res.arrayBuffer());
  return { buffer: resultBuffer, contentType: 'image/png' };
}

async function convertFormat(buffer, format) {
  const sharpFormats = { png: 'png', jpg: 'jpeg', jpeg: 'jpeg', webp: 'webp' };
  const sharpFmt = sharpFormats[format] || 'png';

  const outputBuffer = await sharp(buffer)
    .toFormat(sharpFmt, { quality: 90 })
    .toBuffer();

  const mimeMap = { png: 'image/png', jpeg: 'image/jpeg', webp: 'image/webp' };
  return { buffer: outputBuffer, contentType: mimeMap[sharpFmt] || 'image/png' };
}

async function compressImage(buffer, quality) {
  const meta = await sharp(buffer).metadata();
  const fmt = meta.format;

  let instance = sharp(buffer);

  if (fmt === 'png') {
    instance = instance.png({ compressionLevel: 9, quality: Math.round(quality) });
  } else if (fmt === 'webp') {
    instance = instance.webp({ quality: Math.round(quality) });
  } else {
    // Default to JPEG for compression (best ratio)
    instance = instance.jpeg({ quality: Math.round(quality), mozjpeg: true });
  }

  const outputBuffer = await instance.toBuffer();
  const mimeMap = { png: 'image/png', webp: 'image/webp' };
  return { buffer: outputBuffer, contentType: mimeMap[fmt] || 'image/jpeg' };
}

async function resizeImage(buffer, { width, height, maintainAspect }) {
  if (!width && !height) throw new Error('Especifica al menos ancho o alto para redimensionar.');

  const resizeOpts = {
    width: width || undefined,
    height: height || undefined,
    fit: maintainAspect ? 'inside' : 'fill',
    withoutEnlargement: false,
  };

  const outputBuffer = await sharp(buffer)
    .resize(resizeOpts)
    .toBuffer();

  const meta = await sharp(outputBuffer).metadata();
  const mimeMap = { png: 'image/png', jpeg: 'image/jpeg', webp: 'image/webp' };
  return { buffer: outputBuffer, contentType: mimeMap[meta.format] || 'image/png' };
}

async function adjustImage(buffer, { brightness, contrast, saturation }) {
  // Sharp modulate: brightness/saturation (multipliers); contrast via linear
  const brightnessMultiplier = 1 + (brightness / 100);
  const saturationMultiplier = 1 + (saturation / 100);

  // Contrast: linear(a, b) where a=contrast multiplier, b=offset
  const contrastFactor = 1 + (contrast / 100);
  const contrastOffset = 128 * (1 - contrastFactor);

  const outputBuffer = await sharp(buffer)
    .modulate({
      brightness: Math.max(0.1, brightnessMultiplier),
      saturation: Math.max(0, saturationMultiplier),
    })
    .linear(contrastFactor, contrastOffset)
    .toBuffer();

  const meta = await sharp(outputBuffer).metadata();
  const mimeMap = { png: 'image/png', jpeg: 'image/jpeg', webp: 'image/webp' };
  return { buffer: outputBuffer, contentType: mimeMap[meta.format] || 'image/png' };
}
