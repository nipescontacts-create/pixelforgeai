// frontend/src/components/ToolPanel.jsx

const TOOLS = [
  { id: 'remove-bg', icon: '✂️', label: 'Eliminar fondo', tag: 'IA', tagColor: '#63b3ed' },
  { id: 'convert',   icon: '🔄', label: 'Convertir',       tag: null },
  { id: 'compress',  icon: '🗜️', label: 'Comprimir',       tag: null },
  { id: 'resize',    icon: '📐', label: 'Redimensionar',   tag: null },
  { id: 'adjust',    icon: '🎨', label: 'Ajustes',         tag: null },
];

export default function ToolPanel({ activeTool, setActiveTool, settings, setSettings, hasImage }) {
  const update = (key, val) => setSettings(s => ({ ...s, [key]: val }));

  return (
    <div style={styles.panel}>
      <p style={styles.label}>HERRAMIENTAS</p>

      {TOOLS.map(tool => (
        <button
          key={tool.id}
          style={{
            ...styles.toolBtn,
            ...(activeTool === tool.id ? styles.toolBtnActive : {}),
            opacity: hasImage ? 1 : 0.4,
            cursor: hasImage ? 'pointer' : 'not-allowed',
          }}
          onClick={() => hasImage && setActiveTool(tool.id)}
          disabled={!hasImage}
        >
          <span style={styles.toolIcon}>{tool.icon}</span>
          <span style={styles.toolLabel}>{tool.label}</span>
          {tool.tag && (
            <span style={{ ...styles.tag, borderColor: tool.tagColor, color: tool.tagColor }}>
              {tool.tag}
            </span>
          )}
        </button>
      ))}

      {/* ── Settings por herramienta ── */}
      {activeTool && hasImage && (
        <div style={styles.settings}>
          <p style={styles.settingsLabel}>AJUSTES</p>
          <ToolSettings tool={activeTool} settings={settings} update={update} />
        </div>
      )}

      {!hasImage && (
        <p style={styles.hint}>Sube una imagen para activar las herramientas</p>
      )}
    </div>
  );
}

function ToolSettings({ tool, settings, update }) {
  if (tool === 'convert') return (
    <div style={settingStyles.group}>
      <label style={settingStyles.label}>Formato de salida</label>
      <select
        style={settingStyles.select}
        value={settings.format}
        onChange={e => update('format', e.target.value)}
      >
        <option value="png">PNG</option>
        <option value="jpg">JPG</option>
        <option value="webp">WEBP</option>
      </select>
    </div>
  );

  if (tool === 'compress') return (
    <div style={settingStyles.group}>
      <label style={settingStyles.label}>Calidad: {settings.quality}%</label>
      <input
        type="range" min="10" max="100" step="5"
        value={settings.quality}
        onChange={e => update('quality', Number(e.target.value))}
        style={settingStyles.range}
      />
    </div>
  );

  if (tool === 'resize') return (
    <>
      <div style={settingStyles.group}>
        <label style={settingStyles.label}>Ancho (px)</label>
        <input
          type="number" placeholder="ej: 1920"
          style={settingStyles.input}
          value={settings.width}
          onChange={e => update('width', e.target.value)}
        />
      </div>
      <div style={settingStyles.group}>
        <label style={settingStyles.label}>Alto (px)</label>
        <input
          type="number" placeholder="ej: 1080"
          style={settingStyles.input}
          value={settings.height}
          onChange={e => update('height', e.target.value)}
        />
      </div>
      <label style={{ ...settingStyles.label, display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
        <input
          type="checkbox"
          checked={settings.maintainAspect}
          onChange={e => update('maintainAspect', e.target.checked)}
        />
        Mantener proporción
      </label>
    </>
  );

  if (tool === 'adjust') return (
    <>
      {[
        { key: 'brightness', label: 'Brillo', min: -100, max: 100 },
        { key: 'contrast',   label: 'Contraste', min: -100, max: 100 },
        { key: 'saturation', label: 'Saturación', min: -100, max: 100 },
      ].map(({ key, label, min, max }) => (
        <div key={key} style={settingStyles.group}>
          <label style={settingStyles.label}>{label}: {settings[key] > 0 ? '+' : ''}{settings[key]}</label>
          <input
            type="range" min={min} max={max} step="5"
            value={settings[key]}
            onChange={e => update(key, Number(e.target.value))}
            style={settingStyles.range}
          />
        </div>
      ))}
    </>
  );

  if (tool === 'remove-bg') return (
    <p style={{ fontSize: '12px', color: '#8892a4', lineHeight: 1.6 }}>
      La IA eliminará automáticamente el fondo. Funciona mejor con personas, productos y objetos sobre fondos uniformes.
    </p>
  );

  return null;
}

const styles = {
  panel: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '16px',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    height: 'fit-content',
  },
  label: {
    fontSize: '10px',
    fontWeight: 600,
    letterSpacing: '1.5px',
    color: '#4a5568',
    padding: '4px 8px',
    marginBottom: '4px',
  },
  toolBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 12px',
    borderRadius: '10px',
    border: 'none',
    background: 'transparent',
    color: '#8892a4',
    fontFamily: "'DM Sans', sans-serif",
    fontSize: '14px',
    fontWeight: 500,
    textAlign: 'left',
    transition: 'all 0.15s',
    width: '100%',
  },
  toolBtnActive: {
    background: 'rgba(99,179,237,0.1)',
    color: '#63b3ed',
  },
  toolIcon: { fontSize: '16px', width: '20px', textAlign: 'center', flexShrink: 0 },
  toolLabel: { flex: 1 },
  tag: {
    fontSize: '10px',
    fontWeight: 600,
    padding: '2px 6px',
    borderRadius: '4px',
    border: '1px solid',
  },
  settings: {
    marginTop: '12px',
    paddingTop: '12px',
    borderTop: '1px solid rgba(255,255,255,0.07)',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  settingsLabel: {
    fontSize: '10px',
    fontWeight: 600,
    letterSpacing: '1.5px',
    color: '#4a5568',
    padding: '0 8px',
  },
  hint: {
    fontSize: '12px',
    color: '#4a5568',
    textAlign: 'center',
    padding: '12px 8px',
    lineHeight: 1.5,
  },
};

const settingStyles = {
  group: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '12px', color: '#8892a4', fontWeight: 500 },
  select: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    padding: '8px 10px',
    color: '#f0f4ff',
    fontSize: '13px',
    width: '100%',
  },
  input: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    padding: '8px 10px',
    color: '#f0f4ff',
    fontSize: '13px',
    width: '100%',
  },
  range: { width: '100%', cursor: 'pointer' },
};
