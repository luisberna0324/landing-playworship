import { ProductCapture } from './ProductCapture';
import './VideoShowcases.css';

export function MobileShowcase() {
  return <section className="mobile-showcase" id="movil" aria-labelledby="mobile-showcase-title">
    <div className="container mobile-showcase-grid">
      <div className="mobile-showcase-copy reveal">
        <p className="eyebrow">PLAYWORSHIP EN MÓVIL</p>
        <h2 id="mobile-showcase-title">Tu música.<br /><span>También en tus manos.</span></h2>
        <p>Toca el título para cambiar de canción o de setlist. En horizontal puedes seguir la onda y ajustar la mezcla.</p>
        <p>En Android, iPhone y iPad, abre <strong>⋯ → Letra</strong> en una canción local para <a href="https://help.playworship.app/#letra-acordes">editar el texto y separar versos y coros</a>. En iPhone y iPad también puedes añadir acordes e importar letras en formato ChordPro.</p>
        <div className="mobile-showcase-links"><a className="text-link" href="#descargas-ios">Descargar para iPhone y iPad</a><a className="text-link" href="#descargas-android">Descargar para Android</a></div>
      </div>
      <ProductCapture name="movil" className="mobile-demo-figure reveal"
        alt="Vista horizontal de PlayWorship en Android con la onda de la canción encima del mezclador"
        caption="Mezcla en Android · Vista previa de la 2.5" />
    </div>
  </section>;
}
