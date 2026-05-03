// frontend/src/components/ImagePreview.jsx

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export default function ImagePreview({ image, result, processing, progress, activeTool, settings, onReset }) {

  // Live preview CSS filter for 'adjust' tool
  const liveFilter = activeTool === 'adjust'
    ? `brightness(${1 + settings.brightness / 100}) contrast(${1 + settings.contrast / 100}) saturate(${1 + settings.saturation / 100})`
    : 'none';

  const displayUrl = result ? result.url : image.url;
  const isResult = !!result;

  return (
    <div style={styles.wrapper}>
      {/* ── Top bar ── */}
      <div style={styles.topBar}>
        <div style={styles.fileInfo}>
          <span style={styles.fileName}>{isResult ? result.name : image.name}</span>
          <span style={styles.fileSize}>{formatSize(image.size)}</span>
        </div>
        <div style={styles.badges}>
          {isResult && <span style={styles.badgeSuccess}>✓ Procesado</span>}
          {activeTool && !isResult && (
            <span style={styles.badgeTool}>{activeTool}</span>
          )}
          <button style={styles.resetBtn} onClick={onReset} title="Nueva imagen">
            ✕ Nueva imagen
          </button>
        </div>
      </div>

      {/* ── Image ── */}
      <div style={styles.canvasArea}>
        {processing ? (
          <div style={styles.loader}>
            <div style={styles.loaderRing}></div>
            <p style={styles.loaderText}>Procesando...</p>
            <div style={styles.progressBar}>
              <div style={{ ...styles.progressFill, width: `${progress}%` }}></div>
            </div>
            <p style={styles.progressNum}>{progress}%</p>
          </div>
        ) : (
          <img
            src={displayUrl}
            alt="preview"
            style={{
              ...styles.image,
              filter: liveFilter,
              // Checkerboard bg for transparent images (remove-bg result)
              background: isResult && activeTool === 'remove-bg'
                ? 'repeating-conic-gradient(#1a1a2e 0% 25%, #0d0d1a 0% 50%) 0 0 / 20px 20px'
                : 'transparent',
            }}
          />
        )}
      </div>

      {/* ── Info strip ── */}
      {!processing && (
        <div style={styles.infoStrip}>
          <span style={styles.infoItem}>📐 Previsualización en tiempo real</span>
          {activeTool === 'adjust' && (
            <span style={styles.infoItem}>
              B:{settings.brightness > 0 ? '+' : ''}{settings.brightness}
              · C:{settings.contrast > 0 ? '+' : ''}{settings.contrast}
              · S:{settings.saturation > 0 ? '+' : ''}{settings.saturation}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  wrapper: {
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '16px',
    overflow: 'hidden',
  },
  topBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    borderBottom: '1px solid rgba(255,255,255,0.07)',
    gap: '12px',
    flexWrap: 'wrap',
  },
  fileInfo: { display: 'flex', alignItems: 'center', gap: '10px' },
  fileName: { fontSize: '13px', fontWeight: 500, color: '#f0f4ff' },
  fileSize: { fontSize: '12px', color: '#4a5568' },
  badges: { display: 'flex', alignItems: 'center', gap: '8px' },
  badgeSuccess: {
    background: 'rgba(104,211,145,0.1)',
    border: '1px solid rgba(104,211,145,0.3)',
    borderRadius: '100px',
    padding: '3px 10px',
    fontSize: '12px',
    color: '#68d391',
  },
  badgeTool: {
    background: 'rgba(99,179,237,0.1)',
    border: '1px solid rgba(99,179,237,0.2)',
    borderRadius: '100px',
    padding: '3px 10px',
    fontSize: '12px',
    color: '#63b3ed',
  },
  resetBtn: {
    background: 'transparent',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    padding: '4px 10px',
    color: '#8892a4',
    fontSize: '12px',
    cursor: 'pointer',
    fontFamily: "'DM Sans', sans-serif",
  },
  canvasArea: {
    minHeight: '360px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    background: 'repeating-conic-gradient(rgba(255,255,255,0.02) 0% 25%, transparent 0% 50%) 0 0 / 24px 24px',
  },
  image: {
    maxWidth: '100%',
    maxHeight: '500px',
    objectFit: 'contain',
    borderRadius: '8px',
    transition: 'filter 0.1s ease',
  },
  loader: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
  },
  loaderRing: {
    width: '56px',
    height: '56px',
    border: '3px solid rgba(99,179,237,0.2)',
    borderTopColor: '#63b3ed',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  loaderText: { fontSize: '15px', color: '#8892a4' },
  progressBar: {
    width: '200px',
    height: '4px',
    background: 'rgba(255,255,255,0.1)',
    borderRadius: '2px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #63b3ed, #9f7aea)',
    borderRadius: '2px',
    transition: 'width 0.3s ease',
  },
  progressNum: { fontSize: '13px', color: '#63b3ed', fontWeight: 600 },
  infoStrip: {
    display: 'flex',
    gap: '16px',
    padding: '10px 16px',
    borderTop: '1px solid rgba(255,255,255,0.05)',
    flexWrap: 'wrap',
  },
  infoItem: { fontSize: '12px', color: '#4a5568' },
};
