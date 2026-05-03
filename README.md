# PixelForge AI — MVP

Editor de imágenes SaaS con IA. Stack: React + Vite + Node.js/Express + Sharp + remove.bg + Cloudinary.

## Estructura del proyecto

```
pixelforge/
├── index.html              ← Landing page (HTML puro, deployable en Netlify/Vercel static)
├── privacy.html            ← Política de privacidad
├── terms.html              ← Términos de uso
├── frontend/               ← React app (editor)
│   ├── src/
│   │   ├── pages/Editor.jsx        ← Página principal del editor
│   │   ├── components/
│   │   │   ├── UploadBox.jsx       ← Drag & drop + clipboard + file input
│   │   │   ├── ToolPanel.jsx       ← Sidebar de herramientas y ajustes
│   │   │   ├── ImagePreview.jsx    ← Preview con filtros CSS en tiempo real
│   │   │   ├── ResultViewer.jsx    ← Panel de resultado + descarga + URL
│   │   │   └── ads/
│   │   │       ├── AdBannerTop.jsx ← FUTURE ADS: Banner superior (inactivo)
│   │   │       └── AdSidebar.jsx   ← FUTURE ADS: Sidebar (inactivo)
│   ├── package.json
│   └── vite.config.js
└── backend/                ← Node.js API
    ├── server.js           ← Express + rate limiting + multer
    ├── routes/
    │   ├── process.js      ← Sharp + remove.bg integration
    │   ├── upload.js       ← Cloudinary upload
    │   └── video.js        ← yt-dlp audio extraction
    ├── .env.example        ← Variables de entorno necesarias
    └── package.json
```

## Setup rápido

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# Edita .env con tus API keys
npm run dev
```

**APIs necesarias:**
- [remove.bg](https://www.remove.bg/api) — Plan free: 50 imágenes/mes
- [Cloudinary](https://cloudinary.com) — Plan free: 25GB storage + 25GB bandwidth/mes

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

### 3. Variables de entorno requeridas

```env
REMOVE_BG_API_KEY=...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

## Deploy

### Frontend (Vercel/Netlify)
```bash
cd frontend && npm run build
# Sube /dist a Vercel o Netlify
```

### Backend (Railway/Render/Fly.io)
```bash
# Railway (recomendado para MVP):
railway init && railway up
```

### Landing page estática
`index.html`, `privacy.html` y `terms.html` se pueden servir directamente desde Netlify o Vercel sin build.

## Herramientas implementadas

| Herramienta | Estado | Dependencia |
|-------------|--------|-------------|
| Eliminar fondo | ✅ | remove.bg API |
| Convertir formato | ✅ | Sharp |
| Comprimir | ✅ | Sharp |
| Redimensionar | ✅ | Sharp |
| Ajustes (brillo/contraste/saturación) | ✅ | Sharp |
| Imagen a URL | ✅ | Cloudinary |
| Extraer audio de TikTok | ✅ | yt-dlp (instalar en servidor) |

## Monetización futura

Los espacios de anuncios están preparados pero inactivos:
- `AdBannerTop` — Banner 728x90 sobre el editor
- `AdSidebar` — Banner 300x250 sidebar derecha

Para activar Google AdSense:
1. Registrarse en AdSense
2. Descomentar el código en los componentes `ads/`
3. Reemplazar `ca-pub-XXXXX` con tu Publisher ID

## Analytics

Para activar Google Analytics:
1. Crear propiedad en GA4
2. Descomentar el script en `index.html`
3. Añadir `GOOGLE_ANALYTICS_ID` al `.env` del frontend

## Roadmap sugerido

- [ ] Sistema de cuentas (Clerk o Auth.js)
- [ ] Historial de imágenes procesadas
- [ ] Plan premium (sin límites, más herramientas)
- [ ] Más herramientas IA (upscale, colorize, etc.)
- [ ] API pública para desarrolladores
