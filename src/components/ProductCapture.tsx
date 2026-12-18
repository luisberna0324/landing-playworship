import { useState } from 'react';
import { ProductionVideo } from './ProductionVideo';

const sizes = {
  mezclador: [1920, 1080],
  setlists: [1920, 1080],
  secciones: [1920, 1080],
  letras: [2900, 728],
  ruteo: [1152, 760],
  reproduccion: [656, 460],
  tempo: [656, 632],
  ecualizador: [1920, 1080],
  movil: [1920, 1080],
} as const;

const durations = { transporte: '0:08', navegacion: '0:08', edicion: '0:07' };
const mobileCaptures: Partial<Record<keyof typeof sizes, 'portrait' | 'landscape'>> = {
  ecualizador: 'landscape',
};

interface ProductCaptureProps {
  name: keyof typeof sizes;
  alt: string;
  caption: string;
  className: string;
  clip?: keyof typeof durations | null;
}

export function ProductCapture({ name, alt, caption, className, clip }: ProductCaptureProps) {
  const [showVideo, setShowVideo] = useState(false);
  const [preview, setPreview] = useState('');
  const captionId = `clip-caption-${name}`;
  const [width, height] = sizes[name];
  const poster = `/assets/captures/${name}${name === "tempo" || name === "reproduccion" ? "-panel.png" : ".webp"}`;
  const mobile = mobileCaptures[name];
  const portrait = mobile === 'portrait';
  const image = <picture>
    {mobile && <source media={portrait ? '(max-width: 539px)' : '(max-width: 539px), (max-height: 479px) and (pointer: coarse)'}
      width={portrait ? 1080 : 1920} height={portrait ? 1920 : 1080}
      srcSet={`/assets/captures/${name}-movil.webp`} />}
    <img src={poster} width={width} height={height} alt={alt}
      loading={name === 'mezclador' ? 'eager' : 'lazy'} decoding="async"
      onLoad={mobile ? event => setPreview(event.currentTarget.currentSrc) : undefined} />
  </picture>;
  const enlarge = <a className="capture-link" href={preview || poster} target="_blank" rel="noopener noreferrer">
    {clip ? 'Ampliar imagen ↗' : image}
    <span className="sr-only">{clip ? ' de ' + caption : 'Ampliar imagen'} en otra pestaña</span>
  </a>;

  return <figure className={`product-capture ${className}${portrait ? ' mobile-portrait' : ''}`}>
    <div className="capture-frame">
      {!clip ? enlarge : showVideo
        ? <ProductionVideo source={`/assets/captures/${clip}.mp4`} poster={poster}
            className="feature-demo-video" id={`clip-${name}`} label={caption} describedBy={captionId} />
        : <button type="button" className="recording-link"
            aria-label={`Reproducir demostración de ${caption}, sin audio`}
            onClick={() => setShowVideo(true)}>
            {image}
            <span className="play-chip">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
                <path d="M4 2.7c0-1 .8-1.4 1.7-.9l10 6.2q1.5 1 0 2l-10 6.2C4.8 16.7 4 16.3 4 15.3Z" />
              </svg>
              Ver demo <span>{durations[clip]}</span>
            </span>
          </button>}
    </div>
    <figcaption id={captionId}>
      <span>{caption}{clip && ' · Sin audio'}</span>
      {clip && enlarge}
    </figcaption>
  </figure>;
}
