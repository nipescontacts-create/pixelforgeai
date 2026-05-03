// backend/server.js
// PixelForge AI — Backend Express
// Node.js 18+

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { processImage } from './routes/process.js';
import { uploadToUrl } from './routes/upload.js';
import { extractAudio } from './routes/video.js';

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Security ────────────────────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:5173', 'http://localhost:3000'],
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
}));

// ─── Rate limiting ────────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15 min
  max: 50,                     // 50 requests per window
  message: { error: 'Demasiadas solicitudes. Espera 15 minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,   // 1 hora
  max: 20,                     // 20 uploads por hora (upload a URL externa)
  message: { error: 'Límite de subidas alcanzado. Espera 1 hora.' },
});

app.use('/api/', limiter);
app.use('/api/upload-url', uploadLimiter);

// ─── File upload config ───────────────────────────────────────────────────────
const ALLOWED_MIME = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/bmp'];
const MAX_FILE_MB = 20;

const storage = multer.memoryStorage(); // Procesar en memoria, no guardar en disco

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Formato no permitido: ${file.mimetype}. Usa PNG, JPG, WEBP o GIF.`));
    }
  },
});

// ─── Routes ───────────────────────────────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok', version: '1.0.0' }));

app.post('/api/process', upload.single('image'), processImage);
app.post('/api/upload-url', upload.single('image'), uploadToUrl);
app.post('/api/video/audio', extractAudio);

// ─── Error handler ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: `El archivo supera el límite de ${MAX_FILE_MB}MB.` });
    }
  }
  console.error('[ERROR]', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Error interno del servidor.' });
});

app.listen(PORT, () => {
  console.log(`✅ PixelForge API corriendo en http://localhost:${PORT}`);
});

export default app;
