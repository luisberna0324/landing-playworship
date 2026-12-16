// Production-bundle regression checks. No external requests or real payments.
const { JSDOM, VirtualConsole } = require(process.env.PLAYWORSHIP_QA_JSDOM || 'jsdom');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
const js = fs.readFileSync(path.join(root, 'dist', html.match(/src="([^"]+\.js)"/)[1]), 'utf8');
const store = 'https://apps.apple.com/us/app/playworship/id6819361132';
const microsoftStore = 'https://apps.microsoft.com/detail/9MVD14L6PFCR';
const googlePlay = 'https://play.google.com/store/apps/details?id=com.multitracks.playworship';
const bucket = 'https://storage.googleapis.com/adoracion-studio-installers-20260516-28602/installers';
const manifest = {version:'2.4.2', platforms:{
  windows:{
    available:true,
    url:`${bucket}/windows/v2.4.2/playworship-windows-installer-2.4.2-x64.exe`,
    x86Url:`${bucket}/windows/v2.4.2/playworship-windows-installer-2.4.2-x86.exe`,
  },
  macos:{available:true,url:`${bucket}/macos/v2.4.2/playworship-macos-installer-2.4.2.pkg`},
  android:{available:true,url:`${bucket}/android/v2.4.2/playworship-android-2.4.2-arm64.apk`},
  ios:{available:false},
}};
const delay = () => new Promise(resolve => setTimeout(resolve, 30));
async function scenario(name) {
  const available = name !== 'unavailable';
  const payload = structuredClone(manifest);
  if (name === 'invalid x86') payload.platforms.windows.x86Url = 'https://example.com/installer.exe';
  if (name === 'desktop-only') {
    delete payload.platforms.android;
    delete payload.platforms.ios;
  }
  const dom = new JSDOM('<html><body><div id="root"></div></body></html>', {
    url:'https://production.invalid/#descargas',runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),
  });
  try {
    const w=dom.window,d=w.document;
    w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});
    w.HTMLCanvasElement.prototype.getContext=()=>null;
    w.HTMLElement.prototype.scrollIntoView=function(){};
    w.HTMLMediaElement.prototype.load=function(){};w.HTMLMediaElement.prototype.pause=function(){};
    w.fetch=async()=>({ok:available,status:available?200:503,json:async()=>payload});
    w.eval(js); await delay(); await delay();
    const mac=d.querySelector('[data-platform="macos"]');
    const options=d.querySelector('.download-options');
    const macInstaller=options.querySelector('[data-installer="macos"]');
    assert.equal(options.open,false);
    for (const card of d.querySelectorAll('.download-card')) {
      assert.equal(card.querySelectorAll('.platform-download').length,1);
      assert.equal(card.querySelectorAll('.platform-release-notes').length,1);
      assert.equal(card.querySelectorAll('.download-file, .installation-guide-toggle, .platform-device').length,0);
    }
    assert.equal(mac.querySelector('.platform-download').href,store);
    assert.match(mac.querySelector('.platform-download').textContent,/Mac App Store/);
    assert.equal(mac.querySelector('.platform-download').target,'_blank');
    assert.equal(mac.querySelector('.platform-download').rel,'noopener noreferrer');
    assert.equal(d.querySelectorAll('#descargas .download-card').length,4);
    assert.match(mac.querySelector('.download-requirement').textContent,/macOS 12.0 o posterior/);
    const direct=macInstaller.querySelector('a[href$=".pkg"]');
    assert.equal(direct.href,available?manifest.platforms.macos.url:`${bucket}/macos/v2.0.2/playworship-macos-installer-2.0.2.pkg`);
    assert.doesNotMatch(macInstaller.textContent,/\d+\.\d+\.\d+/);
    assert.equal(Boolean(d.querySelector('.download-fallback[role="status"]')), !available);
    assert.equal(macInstaller.querySelectorAll('a[href="https://testflight.apple.com/join/TsUWWH1r"]').length,1);
    assert.equal(d.querySelector('#descargas-ios .platform-download').href,store);
    assert.equal(d.querySelector('#descargas-windows .platform-download').href,microsoftStore);
    const windowsFiles=[...options.querySelectorAll('[data-installer="windows"] .download-file')].map(link=>link.href);
    const x64=available?manifest.platforms.windows.url:`${bucket}/windows/v2.0.2/playworship-windows-installer-2.0.2-x64.exe`;
    assert.deepEqual(windowsFiles,['current','desktop-only'].includes(name)?[x64,manifest.platforms.windows.x86Url]:[x64]);
    const android = d.querySelector('#descargas-android');
    const androidDownload = android.querySelector('.platform-download');
    assert.equal(androidDownload.href,googlePlay);
    assert.equal(androidDownload.target,'_blank');
    assert.equal(androidDownload.rel,'noopener noreferrer');
    assert.equal(android.querySelectorAll('.platform-download').length,1);
    assert.doesNotMatch(d.querySelector('#descargas').textContent,/\bAPK\b/i);
    assert.equal(d.querySelectorAll('a[href*=".apk"]').length,0);
    assert.match(d.querySelector('#faq').textContent,/Android está disponible en Google Play/);
    assert.match(d.querySelector('#faq a[href="#descargas-android"]').textContent,/Google Play/);
    options.open=true;await delay();
    const toggle=macInstaller.querySelector('.installation-guide-toggle');
    const guide=d.querySelector('#installation-guide-macos');
    toggle.click();await delay();assert.equal(guide.hidden,false);assert.equal(d.activeElement,guide);
    guide.querySelector('button').click();await delay();assert.equal(guide.hidden,true);assert.equal(d.activeElement,toggle);
    toggle.click();await delay();guide.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await delay();assert.equal(guide.hidden,true);
    toggle.click();await delay();toggle.click();await delay();assert.equal(guide.hidden,true);
    toggle.click();await delay();assert.equal(guide.hidden,false);
    options.open=false;await delay();assert.equal(guide.hidden,true);assert.equal(toggle.getAttribute('aria-expanded'),'false');
    options.open=true;await delay();assert.equal(guide.hidden,true);
    console.log('PASS: ' + name + ' manifest; four store-only cards; collapsed desktop installers; Windows architectures; guide focus and reset.');
  } finally {dom.window.close();}
}
(async()=>{for (const name of ['current','unavailable','invalid x86','desktop-only']) await scenario(name);})().catch(e=>{console.error(e);process.exitCode=1;});
