// frontend/src/pages/Editor.jsx
// Core MVP — Image Editor

import { useState, useCallback, useRef } from 'react';
import UploadBox from '../components/UploadBox';
import ImagePreview from '../components/ImagePreview';
import ToolPanel from '../components/ToolPanel';
import ResultViewer from '../components/ResultViewer';
import AdBannerTop from '../components/ads/AdBannerTop';      // FUTURE ADS
import AdSidebar from '../components/ads/AdSidebar';           // FUTURE ADS

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function Editor() {
  const [image, setImage] = useState(null);          // { file, url, name, size }
  const [result, setResult] = useState(null);        // { url, blob, name }
  const [activeTool, setActiveTool] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);

  // Tool-specific settings
  const [settings, setSettings] = useState({
    format: 'png',
    quality: 85,
    width: '',
    height: '',
    maintainAspect: true,
    brightness: 0,
    contrast: 0,
    saturation: 0,
  });

  const handleImageUpload = useCallback((file) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImage({ file, url, name: file.name, size: file.size });
    setResult(null);
    setError(null);
    setActiveTool(null);
    // FUTURE: trackEvent('image_upload', { tool: activeTool, size: file.size });
  }, []);

  const handleProcess = async () => {
    if (!image || !activeTool) return;
    setProcessing(true);
    setError(null);
    setProgress(0);

    try {
      const formData = new FormData();
      formData.append('image', image.file);
      formData.append('tool', activeTool);
      formData.append('settings', JSON.stringify(settings));

      // Simulated progress for UX
      const progressInterval = setInterval(() => {
        setProgress(p => Math.min(p + 15, 85));
      }, 300);

      const res = await fetch(`${API_URL}/api/process`, {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Error procesando la imagen');
      }

      const blob = await res.blob();
      const ext = getOutputExtension(activeTool, settings);
      const name = image.name.replace(/\.[^.]+$/, '') + `_pixelforge.${ext}`;
      const resultUrl = URL.createObjectURL(blob);

      setResult({ url: resultUrl, blob, name });
      // FUTURE: trackEvent('image_processed', { tool: activeTool });

    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleUploadToUrl = async () => {
    if (!result) return;
    setProcessing(true);
    try {
      const formData = new FormData();
      formData.append('image', result.blob, result.name);

      const res = await fetch(`${API_URL}/api/upload-url`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) throw new Error('Error al subir la imagen');
      const { url } = await res.json();
      await navigator.clipboard.writeText(url);
      alert(`✓ URL copiada al portapapeles:\n${url}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleReset = () => {
    setImage(null);
    setResult(null);
    setActiveTool(null);
    setError(null);
    setProgress(0);
  };

  return (
    <div style={styles.root}>
      {/* FUTURE ADS PLACEMENT — Banner superior */}
      <AdBannerTop />

      <header style={styles.header}>
        <a href="/" style={styles.logo}>
          <span style={styles.logoIcon}>⚡</span>
          PixelForge AI
        </a>
        <nav style={styles.nav}>
          <a href="/" style={styles.navLink}>← Inicio</a>
        </nav>
      </header>

      <main style={styles.main}>
        {/* Layout: [tools sidebar] [canvas] [result/ads sidebar] */}
        <div style={styles.layout}>

          {/* ── TOOL PANEL (izquierda) ── */}
          <aside style={styles.sidebar}>
            <ToolPanel
              activeTool={activeTool}
              setActiveTool={setActiveTool}
              settings={settings}
              setSettings={setSettings}
              hasImage={!!image}
            />
          </aside>

          {/* ── CANVAS CENTRAL ── */}
          <section style={styles.canvas}>
            {!image ? (
              <UploadBox onUpload={handleImageUpload} />
            ) : (
              <ImagePreview
                image={image}
                result={result}
                processing={processing}
                progress={progress}
                activeTool={activeTool}
                settings={settings}
                onReset={handleReset}
              />
            )}

            {error && (
              <div style={styles.error}>
                ⚠️ {error}
              </div>
            )}

            {image && activeTool && !processing && (
              <button
                style={styles.processBtn}
                onClick={handleProcess}
                disabled={processing}
              >
                {processing ? 'Procesando...' : `Aplicar: ${TOOL_LABELS[activeTool]}`}
              </button>
            )}
          </section>

          {/* ── RESULTADO + FUTURE ADS SIDEBAR ── */}
          <aside style={styles.resultCol}>
            {result && (
              <ResultViewer
                result={result}
                onUploadToUrl={handleUploadToUrl}
              />
            )}
            {/* FUTURE ADS PLACEMENT — Sidebar derecha */}
            <AdSidebar />
          </aside>

        </div>
      </main>
    </div>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getOutputExtension(tool, settings) {
  if (tool === 'convert') return settings.format;
  if (tool === 'remove-bg') return 'png';
  return 'jpg';
}

const TOOL_LABELS = {
  'remove-bg': 'Eliminar fondo',
  'convert': 'Convertir formato',
  'compress': 'Comprimir',
  'resize': 'Redimensionar',
  'adjust': 'Ajustes de imagen',
  'url': 'Subir a URL',
};

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = {
  root: {
    minHeight: '100vh',
    background: '#080a0f',
    color: '#f0f4ff',
    fontFamily: "'DM Sans', sans-serif",
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 24px',
    borderBottom: '1px solid rgba(255,255,255,0.08)',
    background: 'rgba(8,10,15,0.9)',
    backdropFilter: 'blur(20px)',
    position: 'sticky',
    top: 0,
    zIndex: 50,
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '18px',
    color: '#f0f4ff',
    textDecoration: 'none',
  },
  logoIcon: {
    width: '28px',
    height: '28px',
    background: 'linear-gradient(135deg, #63b3ed, #9f7aea)',
    borderRadius: '7px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
  },
  nav: { display: 'flex', gap: '16px' },
  navLink: { color: '#8892a4', fontSize: '14px', textDecoration: 'none' },
  main: { padding: '24px' },
  layout: {
    display: 'grid',
    gridTemplateColumns: '240px 1fr 280px',
    gap: '20px',
    maxWidth: '1400px',
    margin: '0 auto',
  },
  sidebar: {},
  canvas: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  resultCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  error: {
    background: 'rgba(245,101,101,0.1)',
    border: '1px solid rgba(245,101,101,0.3)',
    borderRadius: '12px',
    padding: '12px 16px',
    fontSize: '14px',
    color: '#fc8181',
  },
  processBtn: {
    background: 'linear-gradient(135deg, #63b3ed, #9f7aea)',
    border: 'none',
    borderRadius: '12px',
    padding: '14px 28px',
    color: '#080a0f',
    fontWeight: 700,
    fontSize: '15px',
    cursor: 'pointer',
    width: '100%',
    fontFamily: "'DM Sans', sans-serif",
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
};
