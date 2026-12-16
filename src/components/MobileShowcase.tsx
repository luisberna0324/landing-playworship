import { ProductCapture } from './ProductCapture';
import './VideoShowcases.css';

export function MobileShowcase() {
  return <section className="mobile-showcase" id="movil" aria-labelledby="mobile-showcase-title">
    <div className="container mobile-showcase-grid">
      <div className="mobile-showcase-copy">
        <p className="eyebrow">Teléfonos y tabletas</p>
        <h2 id="mobile-showcase-title">La mezcla en tus manos.</h2>
        <p>Cambia de canción y ajusta los canales desde tu móvil. También puedes usarlo como <a href="https://help.playworship.app/#control-remoto">control remoto</a> en la misma red y dejar que el audio salga del ordenador.</p>
        <p>En Android, iPhone y iPad puedes <a href="https://help.playworship.app/#letra-acordes">editar la letra</a>. En iPhone y iPad también puedes añadir acordes e importar archivos ChordPro.</p>
        <div className="mobile-showcase-links">
          <a className="text-link" href="#descargas-ios">iPhone y iPad <span aria-hidden="true">↓</span></a>
          <a className="text-link" href="#descargas-android">Android <span aria-hidden="true">↓</span></a>
        </div>
      </div>
      <ProductCapture name="movil" className="mobile-demo-figure"
        alt="Vista horizontal en Android con la onda de la canción encima del mezclador"
        caption="Mezclador en Android" />
    </div>
  </section>;
}
