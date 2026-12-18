import { useRef, useState } from 'react';
import { ProductCapture } from './ProductCapture';
import './VideoShowcases.css';

const DEMOS = [
  {
    id: 'setlists', tab: 'Setlists', guide: 'canciones-setlists', link: 'Preparar un setlist',
    title: 'Enlaza tus canciones.',
    description: 'Ordena las canciones y elige qué ocurre al terminar cada una. Puedes detener la reproducción, pasar a la siguiente o hacer un fundido entre pistas compatibles.',
    caption: 'Canciones del setlist', alt: 'Lista de canciones en orden de reproducción junto al reproductor',
    clip: 'navegacion',
  },
  {
    id: 'secciones', tab: 'Secciones', guide: 'secciones-marcadores', link: 'Editar las secciones',
    title: 'Anticipa cada entrada.',
    description: 'Marca versos, coros y conteos en el escritorio. Con una pista de guía compatible, usa «Detectar secciones» y escucha las sugerencias antes de confirmarlas.',
    caption: 'Secciones en escritorio', alt: 'Coro en reproducción entre bloques de colores con controles para saltar, repetir y silenciar',
    clip: 'edicion',
  },
  {
    id: 'letras', tab: 'Letras', guide: 'holyrics', link: 'Conectar Holyrics',
    title: 'Proyecta la letra a tiempo.',
    description: 'En el escritorio, conecta Holyrics o FreeShow y marca los cambios de diapositiva. Cuando hay muchas frases cortas, activa «Solo puntos» para despejar la vista.',
    caption: 'Vista Letras con FreeShow', alt: 'Línea de tiempo con las marcas de letras y el selector de FreeShow',
    clip: null,
  },
  {
    id: 'ruteo', tab: 'Ruteo', guide: 'audio-ruteo', link: 'Configurar las salidas',
    title: 'Separa el clic de la música.',
    description: 'Si tu interfaz tiene salidas independientes, envía el clic y la guía a los audífonos de la banda. El público escuchará solo las pistas que elijas.',
    caption: 'Configuración de salidas', alt: 'Pantalla de Ruteo con Click en mono por el canal 1 y Cues por el canal 2',
    clip: null,
  },
  {
    id: 'reproduccion', tab: 'Reproducción', guide: 'reproduccion/ventana-fade', link: 'Ajustar el tramo de reproducción',
    title: 'Empieza y termina donde quieras.',
    description: 'Pulsa el reloj y elige el inicio y el final de la canción. Ajusta la duración del fundido y comprueba en qué momento empieza a bajar el volumen.',
    caption: 'Inicio, fin y fundido final', alt: 'Panel de reproducción con un fundido de un segundo desde 00:29', clip: null,
  },
  {
    id: 'tempo', tab: 'Tempo', guide: 'tono-tempo/tempo', link: 'Cambiar el tempo y el compás',
    title: 'Sigue el pulso de tu banda.',
    description: 'Marca el ritmo con TAP o escribe los BPM. El tempo original queda a la vista y puedes recuperarlo con Restaurar sin cambiar el compás.',
    caption: 'Tempo y compás', alt: 'Tempo ajustado a 127.5 BPM y opción para restaurar los 120 BPM originales', clip: null,
  },
  {
    id: 'ecualizador', tab: 'Ecualizador', beta: true,
    title: 'Afina el sonido de cada pista.',
    description: 'Pulsa el nombre de una pista para abrir su ecualizador. Mientras escuchas, observa el espectro y mueve los puntos de la curva para ajustar graves, medios y agudos.',
    caption: 'Ecualizador por pista', alt: 'Curva de ecualización y espectro del bajo sobre los canales del mezclador',
    guide: 'mezclador-automatizacion/ecualizador', link: 'Aprender a ecualizar una pista', clip: null,
  },
] as const;

export function ProductOverview() {
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const demo = DEMOS[selected];
  const selectTab = (index: number) => {
    const tab = tabs.current[index];
    if (!tab) return;
    setSelected(index);
    tab.focus();
  };

  return <section className="demo-section feature-demos" id="demo" aria-labelledby="demo-title">
    <div className="container">
      <div className="section-intro">
        <p className="eyebrow">Funciones</p>
        <h2 id="demo-title">Del ensayo al escenario</h2>
      </div>
      <div className="demo-tabs" role="tablist" aria-label="Funciones de PlayWorship" onKeyDown={event => {
        const next = event.key === 'ArrowRight' ? (selected + 1) % DEMOS.length : event.key === 'ArrowLeft' ? (selected + DEMOS.length - 1) % DEMOS.length : event.key === 'Home' ? 0 : event.key === 'End' ? DEMOS.length - 1 : null;
        if (next !== null) { event.preventDefault(); selectTab(next); }
      }}>
        {DEMOS.map((item, index) => <button key={item.id} ref={element => { tabs.current[index] = element; }} id={`demo-tab-${item.id}`} type="button" role="tab" aria-selected={selected === index} aria-controls="feature-demo-panel" tabIndex={selected === index ? 0 : -1} onClick={() => setSelected(index)}>{item.tab}</button>)}
      </div>
      <div id="feature-demo-panel" role="tabpanel" aria-labelledby={`demo-tab-${demo.id}`} tabIndex={0}>
        <div className="feature-demo-heading">
          {'beta' in demo && <p className="eyebrow">En beta</p>}
          <h3>{demo.title}</h3>
          <div>
            <p>{demo.description}</p>
            <div className="feature-guides">
              <a className="text-link" href={`https://help.playworship.app/#${demo.guide}`}>{demo.link} <span aria-hidden="true">→</span></a>
              {demo.id === 'letras' && <a className="text-link" href="https://help.playworship.app/#freeshow">Conectar FreeShow <span aria-hidden="true">→</span></a>}
            </div>
          </div>
        </div>
        <ProductCapture key={demo.id} name={demo.id} className="feature-demo-figure"
          alt={demo.alt} caption={demo.caption} clip={demo.clip} />
      </div>
    </div>
  </section>;
}
