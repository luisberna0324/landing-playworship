const workflows = [
  {
    icon: 'M3 7V5a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM12 10v6m-3-3h6',
    title: 'Importa tus pistas',
    text: 'Añade los archivos de cada instrumento y organiza tus canciones en la biblioteca.',
    guide: 'importar-canciones',
  },
  {
    icon: 'M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4',
    title: 'Ensaya por secciones',
    text: 'Repite un verso, un coro o un puente hasta que toda la banda entre a tiempo.',
    guide: 'reproduccion',
  },
  {
    icon: 'M5 4v3m0 4v9m7-16v9m0 4v3m7-16v5m0 4v7M2 9h6m1 6h6m1-4h6',
    title: 'Mezcla por canal',
    text: 'Ajusta el volumen de cada pista o escúchala por separado. Al volver a la canción, recuperas los niveles y silencios.',
    guide: 'mezclador-automatizacion/controles-mezcla',
  },
];

export function ScrollShowcase() {
  return <nav className="workflow-section" id="producto" aria-label="Guías para empezar">
    <div className="container workflow-grid">
      {workflows.map(item => <a key={item.guide} href={`https://help.playworship.app/#${item.guide}`}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={item.icon} /></svg>
        <div><strong>{item.title} <span aria-hidden="true">↗</span></strong><p>{item.text}</p></div>
      </a>)}
    </div>
  </nav>;
}
