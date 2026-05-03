// frontend/src/components/UploadBox.jsx
import { useCallback, useState } from 'react';

const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/bmp'];
const MAX_MB = 20;

export default function UploadBox({ onUpload }) {
  const [dragging, setDragging] = useState(false);
  const [dragError, setDragError] = useState(null);

  const validate = (file) => {
    if (!ACCEPTED.includes(file.type)) {
      setDragError('Formato no soportado. Usa PNG, JPG, WEBP o GIF.');
      return false;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setDragError(`El archivo supera el límite de ${MAX_MB}MB.`);
      return false;
    }
    return true;
  };

  const handleFile = useCallback((file) => {
    setDragError(null);
    if (file && validate(file)) onUpload(file);
  }, [onUpload]);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const onDragOver = (e) => { e.preventDefault(); setDragging(true); };
  const onDragLeave = () => setDragging(false);

  const onFileInput = (e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
  };

  // Paste from clipboard
  const onPaste = useCallback((e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        handleFile(item.getAsFile());
        break;
      }
    }
  }, [handleFile]);

  return (
    <div
      style={{
        ...styles.wrapper,
        borderColor: dragging ? '#63b3ed' : 'rgba(255,255,255,0.1)',
        background: dragging ? 'rgba(99,179,237,0.05)' : 'rgba(255,255,255,0.02)',
        boxShadow: dragging ? '0 0 40px rgba(99,179,237,0.1)' : 'none',
      }}
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onPaste={onPaste}
      tabIndex={0}
    >
      <div style={styles.icon}>🖼️</div>
      <h3 style={styles.title}>Arrastra tu imagen aquí</h3>
      <p style={styles.sub}>o usa una de las opciones</p>

      <div style={styles.actions}>
        <label style={styles.uploadBtn}>
          📁 Seleccionar archivo
          <input
            type="file"
            accept={ACCEPTED.join(',')}
            onChange={onFileInput}
            style={{ display: 'none' }}
          />
        </label>

        <button
          style={styles.pasteBtn}
          onClick={async () => {
            try {
              const items = await navigator.clipboard.read();
              for (const item of items) {
                for (const type of item.types) {
                  if (type.startsWith('image/')) {
                    const blob = await item.getType(type);
                    handleFile(new File([blob], 'pasted.png', { type }));
                    return;
                  }
                }
              }
              setDragError('No hay imagen en el portapapeles. Copia una imagen primero.');
            } catch {
              setDragError('Pega con Ctrl+V estando enfocado en esta área.');
            }
          }}
        >
          📋 Pegar (Ctrl+V)
        </button>
      </div>

      <p style={styles.hint}>PNG, JPG, WEBP, GIF · Máx. {MAX_MB}MB</p>

      {dragError && (
        <div style={styles.error}>⚠️ {dragError}</div>
      )}
    </div>
  );
}

const styles = {
  wrapper: {
    border: '2px dashed',
    borderRadius: '20px',
    padding: '60px 40px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    minHeight: '400px',
    justifyContent: 'center',
    outline: 'none',
  },
  icon: { fontSize: '56px', marginBottom: '8px' },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '22px',
    fontWeight: '700',
    color: '#f0f4ff',
    margin: 0,
  },
  sub: { fontSize: '15px', color: '#8892a4', margin: 0 },
  actions: { display: 'flex', gap: '12px', marginTop: '8px', flexWrap: 'wrap', justifyContent: 'center' },
  uploadBtn: {
    background: 'linear-gradient(135deg, #63b3ed, #9f7aea)',
    border: 'none',
    borderRadius: '10px',
    padding: '10px 20px',
    color: '#080a0f',
    fontWeight: 600,
    fontSize: '14px',
    cursor: 'pointer',
    fontFamily: "'DM Sans', sans-serif",
  },
  pasteBtn: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px',
    padding: '10px 20px',
    color: '#f0f4ff',
    fontWeight: 500,
    fontSize: '14px',
    cursor: 'pointer',
    fontFamily: "'DM Sans', sans-serif",
  },
  hint: { fontSize: '12px', color: '#4a5568', margin: 0 },
  error: {
    background: 'rgba(245,101,101,0.1)',
    border: '1px solid rgba(245,101,101,0.25)',
    borderRadius: '8px',
    padding: '8px 14px',
    fontSize: '13px',
    color: '#fc8181',
    marginTop: '8px',
  },
};
