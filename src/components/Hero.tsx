import { ProductCapture } from './ProductCapture';

export function Hero() {
  return <section className="hero" id="top" aria-labelledby="hero-title">
    <div className="container hero-grid">
      <div className="hero-copy">
        <p className="eyebrow">Reproductor multitrack</p>
        <h1 id="hero-title">Tus multitracks,<br /> <span>en vivo.</span></h1>
        <p className="hero-subtitle">Prepara el setlist de tu banda o equipo de alabanza. Mezcla cada instrumento, sigue las entradas y toca sin conexión.</p>
        <div className="hero-actions">
          <a className="btn-primary" href="#descargas">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" /></svg>
            Descargar gratis
          </a>
          <a className="btn-secondary" href="#precios">Ver planes</a>
        </div>
        <p className="hero-note">Windows, macOS, Android, iPhone y iPad</p>
      </div>
      <ProductCapture name="mezclador" className="hero-visual"
        alt="PlayWorship con la forma de onda, el setlist y los canales del mezclador"
        caption="Reproducción y mezcla" clip="transporte" />
    </div>
  </section>;
}
