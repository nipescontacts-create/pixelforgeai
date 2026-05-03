// frontend/src/components/ResultViewer.jsx

export default function ResultViewer({ result, onUploadToUrl }) {
  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = result.url;
    a.download = result.name;
    a.click();
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <span style={styles.title}>✓ Resultado listo</span>
      </div>

      <div style={styles.preview}>
        <img
          src={result.url}
          alt="resultado"
          style={styles.thumb}
        />
      </div>

      <div style={styles.actions}>
        <button style={styles.downloadBtn} onClick={handleDownload}>
          ⬇️ Descargar
        </button>

        <button style={styles.urlBtn} onClick={onUploadToUrl} title="Subir y obtener URL pública">
          🔗 Subir & copiar URL
        </button>
      </div>

      <p style={styles.filename}>{result.name}</p>
    </div>
  );
}

const styles = {
  wrapper: {
    background: 'rgba(104,211,145,0.05)',
    border: '1px solid rgba(104,211,145,0.2)',
    borderRadius: '16px',
    overflow: 'hidden',
  },
  header: {
    padding: '12px 16px',
    borderBottom: '1px solid rgba(104,211,145,0.15)',
  },
  title: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#68d391',
  },
  preview: {
    padding: '16px',
    display: 'flex',
    justifyContent: 'center',
    background: 'repeating-conic-gradient(rgba(255,255,255,0.02) 0% 25%, transparent 0% 50%) 0 0 / 16px 16px',
  },
  thumb: {
    maxWidth: '100%',
    maxHeight: '200px',
    objectFit: 'contain',
    borderRadius: '8px',
  },
  actions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: '12px 16px',
  },
  downloadBtn: {
    background: 'linear-gradient(135deg, #68d391, #38a169)',
    border: 'none',
    borderRadius: '10px',
    padding: '10px',
    color: '#1a202c',
    fontWeight: 700,
    fontSize: '14px',
    cursor: 'pointer',
    width: '100%',
    fontFamily: "'DM Sans', sans-serif",
  },
  urlBtn: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px',
    padding: '10px',
    color: '#f0f4ff',
    fontWeight: 500,
    fontSize: '14px',
    cursor: 'pointer',
    width: '100%',
    fontFamily: "'DM Sans', sans-serif",
  },
  filename: {
    fontSize: '11px',
    color: '#4a5568',
    textAlign: 'center',
    padding: '0 16px 12px',
    wordBreak: 'break-all',
  },
};
