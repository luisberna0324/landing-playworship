import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { attachProductionVideo } from './productionVideoPlayback';

type ProductionVideoProps = {
  source?: string;
  poster?: string;
  id?: string;
  width?: number;
  height?: number;
  className?: string;
  label?: string;
  describedBy?: string;
};

const usePlaybackEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Mounted only by a play button. Start within the click for mobile and reduced motion. */
export function ProductionVideo({
  source = '/assets/captures/transporte.mp4',
  poster = '/assets/captures/mezclador.webp',
  id = 'hero-production-video',
  width = 1280,
  height = 720,
  className = 'hero-demo-video',
  label = 'Reproducción de una canción en PlayWorship, sin audio',
  describedBy = 'hero-demo-caption',
}: ProductionVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);

  usePlaybackEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const playback = attachProductionVideo(video, { source });
    playback.playManually();
    video.focus({ preventScroll: true });
    return () => playback.destroy();
  }, [source]);

  return <>
    <video ref={videoRef} id={id} className={className} width={width} height={height}
      controls muted playsInline preload="none" poster={poster}
      aria-label={label} aria-describedby={describedBy}
      onError={() => setFailed(true)} onPlaying={() => setFailed(false)}>
      Tu navegador no puede reproducir este video. <a href={source}>Abrir el video de PlayWorship</a>.
    </video>
    {failed && <p className="clip-error" role="status">
      No se pudo reproducir la demo. <a href={source}>Abrir el video</a>
    </p>}
  </>;
}
