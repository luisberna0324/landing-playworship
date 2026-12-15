import { useRef, useState } from 'react';
import { ProductionVideo } from './ProductionVideo';

const sizes = {
  mezclador: [1920, 1080],
  biblioteca: [1920, 1080],
  setlists: [1920, 1080],
  secciones: [1920, 1080],
  letras: [2900, 728],
  ruteo: [1152, 760],
  movil: [1920, 1080],
} as const;

type Capture = keyof typeof sizes;

export function CaptureImage({ name, alt }: { name: Capture; alt: string }) {
  const [width, height] = sizes[name];
  return <img src={`/assets/captures/${name}.webp`} width={width} height={height}
    alt={alt} loading={name === 'mezclador' ? 'eager' : 'lazy'} decoding="async" />;
}

interface ProductCaptureProps {
  name: Capture;
  alt: string;
  caption: string;
  className: string;
  clip?: 'transporte' | 'navegacion' | 'edicion' | null;
}

/** Load the recording only when someone asks to watch this workflow. */
export function ProductCapture({ name, alt, caption, className, clip }: ProductCaptureProps) {
  const videoCaptionId = `clip-caption-${name}`;
  const dialog = useRef<HTMLDialogElement>(null);
  const [showVideo, setShowVideo] = useState(false);

  return <figure className={`product-capture ${className}`}>
    <a className="capture-link" href={`/assets/captures/${name}.webp`} target="_blank" rel="noopener noreferrer">
      <CaptureImage name={name} alt={alt} />
      <span className="sr-only">Ampliar captura en otra pestaña</span>
    </a>
    {clip && <dialog ref={dialog} className="recording-dialog" aria-labelledby={videoCaptionId} onClose={() => setShowVideo(false)}>
      <header>
        <span id={videoCaptionId}>{caption} · Sin audio</span>
        <button type="button" onClick={() => dialog.current?.close()}>Cerrar</button>
      </header>
      <div className="demo-video-window">
        {showVideo && <ProductionVideo source={`/assets/captures/${clip}.mp4`} poster={`/assets/captures/${name}.webp`}
          className="feature-demo-video" width={1280} height={720} id={`clip-${name}`}
          label={caption} describedBy={videoCaptionId} />}
      </div>
    </dialog>}
    <figcaption>
      <span>{caption}</span>
      {clip && <button type="button" className="recording-link" aria-haspopup="dialog" aria-label={`Ver demostración de ${caption}`}
        onClick={() => { setShowVideo(true); dialog.current?.showModal(); }}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
          <path d="M2 1v10l9-5z" />
        </svg>
        Ver demostración
      </button>}
    </figcaption>
  </figure>;
}
