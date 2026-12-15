import { InteractiveBackdrop } from './InteractiveBackdrop';
import { ProductCapture } from './ProductCapture';
export function Hero() {
  return <section className="hero hero-with-background" id="top" aria-labelledby="hero-title">
    <InteractiveBackdrop />
    <div className="container">
      <div className="hero-copy">
        <p className="eyebrow reveal">PLAYWORSHIP · REPRODUCTOR MULTITRACK</p>
        <h1 className="reveal" id="hero-title">Tus multitracks.<br /><span>Tu alabanza, bajo control.</span></h1>
        <p className="hero-subtitle reveal">Prepara tu setlist, marca las entradas y ajusta cada pista.<br className="desktop-break" /> En vivo, sigue la canción y decide cuándo pasar a la siguiente.</p>
        <div className="hero-actions reveal">
          <a className="btn-primary" href="#descargas">Descargar gratis</a>
          <a className="btn-secondary" href="#demo">Explorar la interfaz</a>
        </div>
        <p className="hero-note">Local y sin conexión <span>·</span> Windows, macOS, Android e iOS</p>
      </div>
      <ProductCapture name="mezclador" className="hero-visual reveal"
        alt="PlayWorship con los controles de reproducción, la forma de onda y los canales del mezclador"
        caption="Reproducción en escritorio · Vista previa de la 2.5" clip="transporte" />
    </div>
  </section>;
}
