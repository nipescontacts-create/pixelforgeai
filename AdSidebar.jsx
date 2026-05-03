// frontend/src/components/ads/AdSidebar.jsx
// FUTURE ADS PLACEMENT — Sidebar 300x250 o 160x600
// El div placeholder ya ocupa espacio en el layout para evitar rediseño futuro

export default function AdSidebar() {
  // FUTURE: Activar con Google AdSense, Ezoic, o red propia
  /*
  return (
    <div style={{ width: '100%', minHeight: '250px' }}>
      <ins className="adsbygoogle"
        style={{ display: 'block', width: '300px', height: '250px' }}
        data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
        data-ad-slot="XXXXXXXXXX"
      />
    </div>
  );
  */

  // Durante MVP: espacio reservado invisible para no romper el layout al activar
  return (
    <div
      style={{
        width: '100%',
        minHeight: '250px',
        // Descomenta para ver el espacio durante desarrollo:
        // background: 'rgba(99,179,237,0.03)',
        // border: '1px dashed rgba(99,179,237,0.1)',
        // borderRadius: '12px',
      }}
      data-ad-placeholder="sidebar-300x250"
    />
  );
}
