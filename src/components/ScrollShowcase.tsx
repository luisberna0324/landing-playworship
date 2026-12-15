import { useEffect, useRef } from 'react';
import { CaptureImage } from './ProductCapture';

/** Scroll-linked window fan, using three real PlayWorship product captures. */
export function ScrollShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const update = () => {
      frame = 0;
      const progress = reduced.matches ? 1 : Math.min(1, Math.max(0, (innerHeight * .9 - section.getBoundingClientRect().top) / (innerHeight * 1.3)));
      section.style.setProperty('--stack-progress', progress.toFixed(3));
      section.dataset.progress = progress.toFixed(3);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    reduced.addEventListener('change', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reduced.removeEventListener('change', schedule);
    };
  }, []);
  return <section className="workflow-section" id="producto" ref={sectionRef} aria-labelledby="workflow-title">
    <div className="container">
      <div className="section-intro reveal"><p className="eyebrow">DEL ENSAYO AL SERVICIO</p><h2 id="workflow-title">Cada canción.<br /><span>A tu manera.</span></h2></div>
      <div className="workflow-grid">
        <div className="stack-stage" aria-label="Biblioteca, setlist y secciones de PlayWorship">
          <figure className="stack-window stack-back"><CaptureImage name="biblioteca" alt="Biblioteca de canciones" /></figure>
          <figure className="stack-window stack-middle"><CaptureImage name="setlists" alt="Orden de las canciones del setlist" /></figure>
          <figure className="stack-window stack-front"><CaptureImage name="secciones" alt="Secciones de una canción en la línea de tiempo" /></figure>
        </div>
        <div className="workflow-copy">
          <article className="workflow-item reveal"><span className="workflow-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 5h13M7 12h13M7 19h13M3 5h.01M3 12h.01M3 19h.01" /></svg></span><div><h3>Prepara tu servicio</h3><p>Elige varias canciones de la biblioteca y agrégalas al setlist en el orden en que vas a tocarlas.</p></div></article>
          <article className="workflow-item reveal"><span className="workflow-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4" /></svg></span><div><h3>Encuentra cada sección</h3><p>Reconoce versos, coros y puentes en la onda. En el ensayo, repite el pasaje que necesitas practicar.</p></div></article>
          <article className="workflow-item reveal"><span className="workflow-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 3v18M12 3v18M19 3v18M2 8h6m1 7h6m1-8h6" /></svg></span><div><h3>Dale lugar a cada pista</h3><p>Baja la guitarra si la toca alguien de tu equipo o silencia su pista. Al volver a la canción, recuperas la mezcla guardada en tu dispositivo.</p></div></article>
        </div>
      </div>
      <nav className="workflow-notes reveal" aria-label="Guías para preparar el servicio">
        <a href="https://help.playworship.app/#importar-canciones">Importar pistas</a>
        <a href="https://help.playworship.app/#canciones-setlists">Armar el setlist</a>
        <a href="https://help.playworship.app/#reproduccion">Seguir la canción</a>
        <a href="https://help.playworship.app/#mezclador-automatizacion">Ajustar la mezcla</a>
      </nav>
    </div>
  </section>;
}
