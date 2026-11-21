import { useEffect, useRef, useState } from 'react';
import { useDownloads, windows32BitDownloadUrl } from '../hooks/useDownloads';
import { PlatformIcon } from './PlatformIcon';
import { ReleaseNotesLink } from './ReleaseNotesLink';
import { InstallationGuide, installationGuideId, type DesktopPlatform } from './InstallationGuide';
import { APP_STORE_URL, GOOGLE_PLAY_URL, MICROSOFT_STORE_DEEP_LINK, MICROSOFT_STORE_URL } from '../appLinks';
import './Downloads.css';

const TESTFLIGHT_URL = 'https://testflight.apple.com/join/TsUWWH1r';
const SYSTEMS = [
  { key: 'windows', name: 'Windows', detail: 'Windows 10 y 11', notes: 'Windows', store: { name: 'Microsoft Store', url: MICROSOFT_STORE_URL } },
  { key: 'macos', name: 'macOS', detail: 'macOS 12.0 o posterior', notes: 'macOS', store: { name: 'Mac App Store', url: APP_STORE_URL } },
  { key: 'android', name: 'Android', detail: 'Teléfono y tableta', notes: 'Android', store: { name: 'Google Play', url: GOOGLE_PLAY_URL } },
  { key: 'ios', name: 'iOS', detail: 'iPhone y iPad', notes: 'iPhone y iPad', store: { name: 'App Store', url: APP_STORE_URL } },
] as const;

function LinkArrow({ external = false }: { external?: boolean }) {
  return <svg className="download-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={external ? 'M6 18 18 6M6 6h12v12' : 'M12 4v15m-6-6 6 6 6-6'} /></svg>;
}

export function Downloads() {
  const { downloads, usingFallback } = useDownloads();
  const isWindows = typeof navigator !== 'undefined' && /\bWindows NT\b/i.test(navigator.userAgent);
  const windows32 = windows32BitDownloadUrl(downloads.version, downloads.platforms.windows.x86Url);
  const directVersion = usingFallback ? 'Alternativo · v2.0.2' : `v${downloads.version}`;
  const [guide, setGuide] = useState<DesktopPlatform | null>(null);
  const guideTrigger = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (guide) document.getElementById(installationGuideId(guide))?.focus();
  }, [guide]);

  function closeGuide() {
    setGuide(null);
    guideTrigger.current?.focus();
  }

  return <section className="downloads-section" id="descargas" aria-labelledby="downloads-title">
    <div className="container">
      <header className="section-intro download-heading">
        <p className="eyebrow">ELIGE TU PLATAFORMA</p>
        <h2 id="downloads-title">Tu próximo servicio<br /><span>empieza aquí.</span></h2>
        <p>Descarga PlayWorship gratis en tu equipo.</p>
      </header>

      <div className="download-grid">
        {SYSTEMS.map(system => {
          const { key } = system;
          const desktop = key === 'windows' || key === 'macos';
          return <article key={key} id={`descargas-${key}`} className="download-card" data-platform={key} aria-labelledby={`download-title-${key}`}>
            <span className="platform-symbol"><PlatformIcon platform={key} /></span>
            <h3 id={`download-title-${key}`}>{system.name}</h3>
            <p className="download-requirement">{system.detail}</p>

            <div className="download-actions">
              <a className="platform-download" href={system.store.url} target="_blank" rel="noopener noreferrer">
                <span><span className="sr-only">Descargar en </span>{system.store.name}<span className="sr-only"> para {system.notes} (abre otra pestaña)</span></span><LinkArrow external />
              </a>
              <ReleaseNotesLink platform={system.notes} />
            </div>

            {desktop && <div className="download-alternatives">
              <div className="download-direct-heading">
                <span>Instalador {key === 'windows' ? '.exe' : '.pkg'}</span>
                <small>{directVersion}</small>
              </div>
              {key === 'windows'
                ? <div className="download-architecture">
                  <a href={downloads.platforms.windows.url} className="download-file">64 bits<span className="sr-only"> para Windows</span><LinkArrow /></a>
                  {windows32 && <a href={windows32} className="download-file">32 bits<span className="sr-only"> para Windows</span><LinkArrow /></a>}
                </div>
                : <a href={downloads.platforms.macos.url} className="download-file">Descargar .pkg<span className="sr-only"> para macOS</span><LinkArrow /></a>}
              {key === 'windows' && isWindows && <a className="download-extra" href={MICROSOFT_STORE_DEEP_LINK}>Abrir en la app de Microsoft Store <LinkArrow external /></a>}
              {key === 'macos' && <a className="download-extra" href={TESTFLIGHT_URL} target="_blank" rel="noopener noreferrer">Probar beta en TestFlight<span className="sr-only"> (abre otra pestaña)</span><LinkArrow external /></a>}
              <button type="button" className="installation-guide-toggle"
                aria-expanded={guide === key} aria-controls={installationGuideId(key)}
                onClick={event => {
                  guideTrigger.current = event.currentTarget;
                  setGuide(guide === key ? null : key);
                }}>Guía de instalación</button>
            </div>}
          </article>;
        })}
      </div>

      <div className="download-guides">
        <InstallationGuide platform="windows" open={guide === 'windows'} onClose={closeGuide} />
        <InstallationGuide platform="macos" open={guide === 'macos'} onClose={closeGuide} />
      </div>
      {usingFallback && <p className="download-fallback" role="status">Mostramos enlaces alternativos porque no pudimos verificar la versión más reciente de los instaladores.</p>}
      <p className="download-support">¿Necesitas ayuda para instalar? <a href="https://help.playworship.app">Visita el centro de ayuda</a>.</p>
    </div>
  </section>;
}
