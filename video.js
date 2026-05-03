// backend/routes/video.js
// Extracción de audio de TikTok/YouTube con yt-dlp
// IMPORTANTE: Solo para contenido con derechos propios o licencia permisiva

import { exec } from 'child_process';
import { promisify } from 'util';
import { createReadStream, unlinkSync, existsSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import { randomUUID } from 'crypto';
import rateLimit from 'express-rate-limit';

const execAsync = promisify(exec);

// Rate limit estricto para video (operaciones costosas)
export const videoRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { error: 'Límite de extracciones de audio: 5 por hora.' },
});

// Validación básica de URL (TikTok y YouTube)
const ALLOWED_DOMAINS = [
  'tiktok.com', 'www.tiktok.com',
  'youtube.com', 'www.youtube.com', 'youtu.be',
  'm.tiktok.com',
];

function isAllowedUrl(url) {
  try {
    const { hostname } = new URL(url);
    return ALLOWED_DOMAINS.some(d => hostname === d || hostname.endsWith(`.${d}`));
  } catch {
    return false;
  }
}

export async function extractAudio(req, res) {
  const { url } = req.body;

  if (!url) return res.status(400).json({ error: 'URL requerida.' });
  if (!isAllowedUrl(url)) {
    return res.status(400).json({ error: 'URL no permitida. Solo TikTok y YouTube.' });
  }

  const outputId = randomUUID();
  const outputPath = join(tmpdir(), `pf_audio_${outputId}.mp3`);

  try {
    // yt-dlp debe estar instalado en el servidor: pip install yt-dlp
    // -x: extraer audio, --audio-format mp3, --audio-quality 0: mejor calidad
    const cmd = [
      'yt-dlp',
      '-x',
      '--audio-format mp3',
      '--audio-quality 0',
      '--no-playlist',
      `--output "${outputPath}"`,
      `"${url}"`,
    ].join(' ');

    await execAsync(cmd, { timeout: 120_000 }); // 2 min timeout

    if (!existsSync(outputPath)) {
      throw new Error('No se generó el archivo de audio. El video puede ser privado o estar restringido.');
    }

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Disposition', `attachment; filename="pixelforge_audio_${outputId}.mp3"`);

    const stream = createReadStream(outputPath);
    stream.pipe(res);
    stream.on('end', () => {
      try { unlinkSync(outputPath); } catch {}
    });

  } catch (err) {
    try { if (existsSync(outputPath)) unlinkSync(outputPath); } catch {}
    console.error('[video/audio]', err.message);
    res.status(500).json({ error: `Error extrayendo audio: ${err.message}` });
  }
}
