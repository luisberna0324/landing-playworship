import { useEffect, useState } from 'react';

const MANIFEST_URL = import.meta.env.VITE_REVIEW_PREVIEW === 'true'
  ? '/review-downloads.json'
  : import.meta.env.DEV
  ? '/api/downloads/latest.json'
  : 'https://storage.googleapis.com/adoracion-studio-installers-20260516-28602/installers/latest.json';

type PlatformDownload = {
  available: boolean;
  url?: string;
  format?: string;
};

type DownloadManifest = {
  version: string;
  platforms: {
    android?: PlatformDownload & { architecture?: string };
    macos: PlatformDownload;
    windows: PlatformDownload & { x86Url?: string };
  };
};

const fallback: DownloadManifest = {
  version: '2.0.2',
  platforms: {
    macos: {
      available: true,
      url: 'https://storage.googleapis.com/adoracion-studio-installers-20260516-28602/installers/macos/v2.0.2/playworship-macos-installer-2.0.2.pkg',
      format: 'pkg',
    },
    windows: {
      available: true,
      url: 'https://storage.googleapis.com/adoracion-studio-installers-20260516-28602/installers/windows/v2.0.2/playworship-windows-installer-2.0.2-x64.exe',
      format: 'exe',
    },
  },
};

function isInstallerUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' &&
      url.hostname === 'storage.googleapis.com' &&
      url.pathname.startsWith('/adoracion-studio-installers-20260516-28602/installers/');
  } catch {
    return false;
  }
}

function isValidDownload(platform: unknown): platform is PlatformDownload {
  if (!platform || typeof platform !== 'object') return false;
  const item = platform as PlatformDownload;
  return typeof item.available === 'boolean' && (!item.available || isInstallerUrl(item.url));
}

export function androidApkUrl({ version, platforms }: DownloadManifest) {
  const apk = platforms.android;
  if (apk?.available !== true || apk.format !== 'apk' || apk.architecture !== 'arm64'
      || !/^\d+\.\d+\.\d+$/.test(version)) return undefined;
  const expected = `https://storage.googleapis.com/adoracion-studio-installers-20260516-28602/installers/android/v${version}/playworship-android-${version}-arm64.apk`;
  return apk.url === expected ? apk.url : undefined;
}

export function windows32BitDownloadUrl(version: string, value: unknown): string | undefined {
  if (!isInstallerUrl(value) || !/^\d+\.\d+\.\d+$/.test(version)) return undefined;
  const path = new URL(value).pathname;
  const filename = `playworship-windows-installer-${version}-x86.exe`;
  return path.endsWith(`/installers/windows/v${version}/${filename}`) ? value : undefined;
}

function isValidManifest(value: unknown): value is DownloadManifest {
  if (!value || typeof value !== 'object') return false;
  const manifest = value as DownloadManifest;
  return /^\d+\.\d+\.\d+$/.test(manifest.version) &&
    !!manifest.platforms &&
    (['macos', 'windows'] as const).every((key) =>
      isValidDownload(manifest.platforms[key]) && manifest.platforms[key].available);
}

export function useDownloads() {
  const [downloads, setDownloads] = useState(fallback);

  useEffect(() => {
    const controller = new AbortController();
    fetch(MANIFEST_URL, { cache: 'no-cache', signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Download manifest: ${response.status}`);
        return response.json();
      })
      .then((value: unknown) => {
        if (isValidManifest(value)) setDownloads(value);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return { downloads, usingFallback: downloads === fallback };
}
