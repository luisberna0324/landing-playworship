import { useRef, useState } from 'react';
import { ProductCapture } from './ProductCapture';
import './VideoShowcases.css';

const DEMOS = [
  {
    id: 'setlists', tab: 'Setlists', guide: 'canciones-setlists', link: 'Preparar un setlist',
    title: 'Decide cómo termina cada canción.',
    description: 'Abre los tres puntos de la canción. Puedes detenerte al final, pasar a la siguiente o enlazar ambas canciones con un fundido cuando sean compatibles.',
    caption: 'Canciones del setlist', alt: 'Lista de canciones en el orden del servicio junto al reproductor',
    clip: 'navegacion',
  },
  {
    id: 'secciones', tab: 'Secciones', guide: 'secciones-marcadores', link: 'Editar las secciones',
    title: 'Reconoce cada entrada en la onda.',
    description: 'En el escritorio, marca los versos, los coros y los conteos. Si tienes una pista de guía y aparece «Detectar secciones», escucha las sugerencias antes de confirmarlas.',
    caption: 'Secciones en escritorio', alt: 'Secciones delimitadas por colores en la forma de onda, encima del mezclador',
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
    title: 'Elige las salidas de cada instrumento.',
    description: 'En Ruteo, elige mono o estéreo y el canal de salida de cada tipo de pista. Si tu interfaz tiene salidas independientes, reserva una para el clic de la banda.',
    caption: 'Configuración de salidas', alt: 'Pantalla de Ruteo con Click en mono por el canal 1 y Cues por el canal 2',
    clip: null,
  },
] as const;

export function ProductOverview() {
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const demo = DEMOS[selected];

  return <section className="demo-section feature-demos" id="demo" aria-labelledby="demo-title">
    <div className="container">
      <div className="section-intro reveal">
        <p className="eyebrow">EXPLORA LA INTERFAZ</p>
        <h2 id="demo-title">Del primer setlist<br /><span>al último detalle.</span></h2>
        <p>Estas capturas muestran una vista previa de PlayWorship 2.5. Las funciones disponibles pueden variar según tu versión y plataforma.</p>
      </div>
      <div className="demo-tabs" role="tablist" aria-label="Funciones de PlayWorship" onKeyDown={event => {
        const next = event.key === 'ArrowRight' ? (selected + 1) % DEMOS.length : event.key === 'ArrowLeft' ? (selected + DEMOS.length - 1) % DEMOS.length : event.key === 'Home' ? 0 : event.key === 'End' ? DEMOS.length - 1 : null;
        if (next !== null) { event.preventDefault(); setSelected(next); tabs.current[next]?.focus(); }
      }}>
        {DEMOS.map((item, index) => <button key={item.id} ref={element => { tabs.current[index] = element; }} id={`demo-tab-${item.id}`} type="button" role="tab" aria-selected={selected === index} aria-controls="feature-demo-panel" tabIndex={selected === index ? 0 : -1} onClick={() => setSelected(index)}>{item.tab}</button>)}
      </div>
      <div id="feature-demo-panel" role="tabpanel" aria-labelledby={`demo-tab-${demo.id}`} tabIndex={0}>
        <div className="feature-demo-heading">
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
