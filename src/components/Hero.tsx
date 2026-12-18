import { useState } from 'react';

export function Hero() {
  const [failed, setFailed] = useState(false);
  const [autoplay] = useState(() => typeof window !== 'undefined' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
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
      <figure className="product-capture hero-visual">
        <div className="capture-frame">
          {failed ? <a href="/assets/captures/mezclador.webp" className="capture-link">
            <img src="/assets/captures/mezclador.webp" width="1920" height="1080"
              alt="Setlist, forma de onda y mezclador de PlayWorship" />
          </a> : <video src="/assets/captures/luz-de-esperanza.mp4"
            width="1600" height="900" poster="/assets/captures/mezclador.webp"
            autoPlay={autoplay} muted playsInline controls loop preload="metadata"
            aria-label="Luz de esperanza en PlayWorship, desde la Biblioteca hasta el coro y el ecualizador"
            aria-describedby="hero-demo-caption" onError={() => setFailed(true)} />}
        </div>
        <figcaption id="hero-demo-caption">
          <span>{failed ? 'Reproducción y mezcla' : 'Luz de esperanza · 30 s'}</span>
          <a className="capture-link" href="/assets/captures/mezclador.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a>
        </figcaption>
      </figure>
    </div>
  </section>;
}
