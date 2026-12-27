import { useEffect, useRef, useState } from 'react';
import { androidApkUrl, useDownloads, windows32BitDownloadUrl } from '../hooks/useDownloads';
import { PlatformIcon } from './PlatformIcon';
import { ReleaseNotesLink } from './ReleaseNotesLink';
import { InstallationGuide, installationGuideId, type DesktopPlatform } from './InstallationGuide';
import { APP_STORE_URL, GOOGLE_PLAY_URL, MICROSOFT_STORE_DEEP_LINK, MICROSOFT_STORE_URL } from '../appLinks';
import './Downloads.css';

const TESTFLIGHT_URL = 'https://testflight.apple.com/join/TsUWWH1r';
const SYSTEMS = [
  { key: 'windows', destination: 'microsoft_store', name: 'Windows', detail: 'Windows 10 y 11', notes: 'Windows', store: { name: 'Microsoft Store', url: MICROSOFT_STORE_URL } },
  { key: 'macos', destination: 'mac_app_store', name: 'macOS', detail: 'macOS 12.0 o posterior', notes: 'macOS', store: { name: 'Mac App Store', url: APP_STORE_URL } },
  { key: 'android', destination: 'google_play', name: 'Android', detail: 'Teléfono y tableta', notes: 'Android', store: { name: 'Google Play', url: GOOGLE_PLAY_URL } },
  { key: 'ios', destination: 'app_store', name: 'iOS', detail: 'iPhone y iPad', notes: 'iPhone y iPad', store: { name: 'App Store', url: APP_STORE_URL } },
] as const;

export function Downloads() {
  const { downloads, usingFallback } = useDownloads();
  const isWindows = typeof navigator !== 'undefined' && /\bWindows NT\b/i.test(navigator.userAgent);
  const apk = androidApkUrl(downloads);
  const windows32 = windows32BitDownloadUrl(downloads.version, downloads.platforms.windows.x86Url);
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
        <p className="eyebrow">Descargas</p>
        <h2 id="downloads-title">Descarga PlayWorship gratis</h2>
        <p>Elige tu dispositivo y empieza a tocar sin suscripción.</p>
      </header>

      <div className="download-grid">
        {SYSTEMS.map(system => <article key={system.key} id={`descargas-${system.key}`} className="download-card" data-platform={system.key} aria-labelledby={`download-title-${system.key}`}>
          <div className="download-platform-heading">
            <span className="platform-symbol"><PlatformIcon platform={system.key} device={null} /></span>
            <h3 id={`download-title-${system.key}`}>{system.name}</h3>
          </div>
          <p className="download-requirement">{system.detail}</p>
          <div className="download-actions">
            <a className="platform-download" data-download={system.destination} href={system.store.url} target="_blank" rel="noopener noreferrer">
              <span><span className="sr-only">Descargar en </span>{system.store.name}<span className="sr-only"> para {system.notes} (abre otra pestaña)</span></span>
            </a>
            <ReleaseNotesLink platform={system.notes} />
          </div>
        </article>)}
      </div>

      <details className="download-options" onToggle={event => {
        if (!event.currentTarget.open) setGuide(null);
      }}>
        <summary>
          <span>Otras opciones de instalación<small>{apk ? 'APK para Android, instaladores de escritorio y beta para Mac' : 'Instaladores de escritorio y beta para Mac'}</small></span>
          <svg className="download-chevron" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="m5 7.5 5 5 5-5" /></svg>
        </summary>
        <div className="download-options-content">
          {usingFallback && <p className="download-fallback" role="status">No pudimos verificar los instaladores actuales. Puedes usar estos enlaces alternativos o descargar la app desde las tiendas.</p>}
          <div className="download-options-grid">
            {(['windows', 'macos'] as const).map(platform => <section className="download-installer" data-installer={platform} key={platform} aria-labelledby={`installer-title-${platform}`}>
              <div className="download-direct-heading">
                <h3 id={`installer-title-${platform}`}>{platform === 'windows' ? 'Windows · .exe' : 'macOS · .pkg'}</h3>
              </div>
              {platform === 'windows'
                ? <div className="download-architecture">
                  <a data-download="windows_x64" href={downloads.platforms.windows.url} className="download-file">64 bits<span className="sr-only"> para Windows</span></a>
                  {windows32 && <a data-download="windows_x86" href={windows32} className="download-file">32 bits<span className="sr-only"> para Windows</span></a>}
                </div>
                : <a data-download="macos_pkg" href={downloads.platforms.macos.url} className="download-file">Descargar .pkg<span className="sr-only"> para macOS</span></a>}
              <div className="download-installer-links">
                {platform === 'windows' && isWindows && <a className="download-extra" data-download="microsoft_store" href={MICROSOFT_STORE_DEEP_LINK}>Abrir en la app de Microsoft Store</a>}
                {platform === 'macos' && <a className="download-extra" data-download="testflight" href={TESTFLIGHT_URL} target="_blank" rel="noopener noreferrer">Probar beta en TestFlight<span className="sr-only"> (abre otra pestaña)</span></a>}
                <button type="button" className="installation-guide-toggle"
                  aria-expanded={guide === platform} aria-controls={installationGuideId(platform)}
                  onClick={event => {
                    guideTrigger.current = event.currentTarget;
                    setGuide(guide === platform ? null : platform);
                  }}>Guía de instalación<span className="sr-only"> para {platform === 'windows' ? 'Windows' : 'macOS'}</span></button>
              </div>
            </section>)}
            {apk && <section className="download-installer" id="descargas-apk" data-installer="android" aria-labelledby="installer-title-android">
              <div className="download-direct-heading">
                <h3 id="installer-title-android">Android · .apk</h3>
              </div>
              <a data-download="android_apk" href={apk} className="download-file">Descargar APK</a>
              <p className="download-apk-detail">Para dispositivos sin Google Play.<br />Android 10 o posterior · ARM64 · Versión {downloads.version}</p>
            </section>}
          </div>
          <div className="download-guides">
            <InstallationGuide platform="windows" open={guide === 'windows'} onClose={closeGuide} />
            <InstallationGuide platform="macos" open={guide === 'macos'} onClose={closeGuide} />
          </div>
        </div>
      </details>
      <p className="download-support">¿Ya instalaste la app? <a href="https://help.playworship.app/#primeros-pasos">Sigue la guía de primeros pasos</a>.</p>
    </div>
  </section>;
}
