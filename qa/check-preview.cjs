// DOM-level regression checks only. This is not a browser or layout test.
const {JSDOM} = require(process.env.PLAYWORSHIP_QA_JSDOM || 'jsdom');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'dist/index.html'),'utf8');
const js=fs.readFileSync(path.join(root,'dist',html.match(/src="([^"]+\.js)"/)[1]),'utf8');
const manifest=process.env.PLAYWORSHIP_QA_USE_MANIFEST
 ? JSON.parse(fs.readFileSync(path.join(root,'dist/review-downloads.json'),'utf8'))
 : null;
const checks=[];
function test(name,fn){fn();checks.push({name,result:'pass'});}
function checkReleaseCopy(scope) {
 // Installer URLs include technical versions. Only read copy and accessible names.
 const copy=[];
 const walker=scope.ownerDocument.createTreeWalker(scope,4); // SHOW_TEXT. Separate adjacent labels.
 while (walker.nextNode()) copy.push(walker.currentNode.textContent);
 for (const el of scope.querySelectorAll('[alt],[aria-label],[title]')) {
  for (const name of ['alt','aria-label','title']) copy.push(el.getAttribute(name));
 }
 const text=copy.join(' ').replace(/\b(macOS|Windows|Android|iOS)\s+\d+\.\d+\b/gi,'$1');
 assert.doesNotMatch(text,/\d+\.\d+|vista previa|versi[oó]n preliminar|(?:versi[oó]n|release|build)\s+v?\d+/i,
   'Product copy should not announce an app release or preview');
}
const dom=new JSDOM('<!doctype html><html lang="es"><head></head><body><div id="root"></div></body></html>',{url:process.env.PLAYWORSHIP_QA_URL || 'https://preview.invalid',runScripts:'outside-only',pretendToBeVisual:true});
const w=dom.window;
w.HTMLCanvasElement.prototype.getContext=()=>null;
w.HTMLMediaElement.prototype.load=()=>{};
w.HTMLMediaElement.prototype.play=async()=>{};
w.HTMLMediaElement.prototype.pause=()=>{};
w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});
w.fetch=async(url)=>{
 if (manifest) {
  assert.equal(url, '/review-downloads.json');
  return {ok:true,status:200,json:async()=>manifest};
 }
 return {ok:false,status:503,json:async()=>({})};
};
w.eval(js);
const delay=()=>new Promise(r=>setTimeout(r,30));
(async()=>{
 const d=w.document;
 for (let attempt=0; attempt<80; attempt++) {
  const ready=d.querySelector('h1') && (!manifest || !d.querySelector('.download-fallback') &&
    ['windows','macos'].every(id=>d.querySelector('[data-installer="'+id+'"] .download-file')?.href===manifest.platforms[id].url));
  if(ready) break;
  await delay();
 }

 test('One descriptive H1 and main landmark',()=>{assert.equal(d.querySelectorAll('h1').length,1);assert.ok(d.querySelector('h1').textContent.trim());assert.equal(d.querySelectorAll('main').length,1);});
 test('Every internal anchor has a target and the main sections remain reachable',()=>{
  for(const a of d.querySelectorAll('a[href^="#"]')) assert.ok(d.getElementById(a.getAttribute('href').slice(1)),a.outerHTML);
  for(const id of ['producto','movil','demo','descargas','precios']) assert.ok(d.querySelector('a[href="#'+id+'"]'),id);
 });
 test('The landing and installer labels omit release numbers',()=>checkReleaseCopy(d.getElementById('root')));
 test('All displayed images have alt text and existing local assets',()=>{for(const im of d.querySelectorAll('img')){assert.ok(im.hasAttribute('alt'));assert.ok(fs.existsSync(path.join(root,'public',im.getAttribute('src'))),im.src);}});
 test('Current captures appear before any requested demonstration',()=>{
  assert.equal(d.querySelectorAll('video').length,0);
  assert.equal(d.querySelector('dialog,[role="dialog"],[aria-haspopup="dialog"]'),null);
  assert.match(d.querySelector('.hero-visual img').src,/mezclador\.webp$/);
  assert.match(d.querySelector('.mobile-demo-figure img').src,/movil\.webp$/);
  assert.equal(d.querySelector('.mobile-demo-figure .recording-link'),null);
  assert.equal(d.querySelector('.mobile-demo-figure .capture-link').href,d.querySelector('.mobile-demo-figure img').src);
  const mobile=d.querySelector('.mobile-showcase-copy');
  assert.ok(mobile.querySelector('a[href="https://help.playworship.app/#letra-acordes"]')?.textContent.trim());
  assert.match(mobile.textContent,/iPhone y iPad[^.]*acordes/i);
 });
 test('Decorative animations have no visible pause buttons',()=>assert.equal(d.querySelectorAll('.hero-background-toggle,.motion-toggle').length,0));
 async function checkRecording(selector,file) {
  const figure=d.querySelector(selector);
  const button=figure.querySelector('button.recording-link');
  const poster=button?.querySelector('img');
  test(file+' uses its poster as the inline play button',()=>{
   assert.ok(figure.classList.contains('product-capture'));
   assert.ok(button && poster?.alt);
   assert.equal(figure.querySelector('video'),null);
   assert.equal(button.closest('a'),null);
   assert.equal(figure.querySelector('figcaption .capture-link').href,poster.src);
  });
  button.click(); await delay();
  test(file+' replaces the poster in place with native video controls',()=>{
   assert.equal(d.querySelector('dialog,[role="dialog"]'),null);
   assert.equal(figure.querySelector('.recording-link'),null);
   assert.equal(figure.querySelectorAll('video').length,1);
   const video=figure.querySelector('video');
   assert.ok(video.controls && video.muted && video.hasAttribute('playsinline'));
   assert.equal(video.closest('a,button'),null);
   const source=new URL(video.src || video.querySelector('source')?.src || video.querySelector('a').href).pathname;
   assert.equal(source,'/assets/captures/'+file);
   assert.ok(fs.existsSync(path.join(root,'dist',source)));
   assert.equal(video.poster,poster.src);
   assert.ok(fs.existsSync(path.join(root,'dist',video.getAttribute('poster'))));
   assert.equal(video.width,1280);assert.equal(video.height,720);
   checkReleaseCopy(figure);
  });
 }
 await checkRecording('.hero-visual','transporte.mp4');
 for (const [tab,guide,clip] of [
   ['setlists','canciones-setlists','navegacion.mp4'],
   ['secciones','secciones-marcadores','edicion.mp4'],
   ['letras','holyrics',null],
   ['ruteo','audio-ruteo',null],
   ['preparar',null,null],
   ['equilibrio',null,null],
   ['ecualizador','mezclador-automatizacion/ecualizador',null],
 ]) {
  const button=d.querySelector('#demo-tab-'+tab);
  button.click(); await delay();
  test(tab+' selects its capture and next action',()=>{
   const panel=d.getElementById('feature-demo-panel');
   const photo=panel.querySelector('img');
   assert.equal(panel.querySelector('video'),null,'A tab change must unload the previous demo');
   checkReleaseCopy(panel);
   assert.equal(button.getAttribute('aria-selected'),'true');
   assert.equal(panel.getAttribute('aria-labelledby'),button.id);
   if (guide) assert.equal(panel.querySelector('.text-link').href,'https://help.playworship.app/#'+guide);
   else assert.ok(panel.querySelector('button.text-link[aria-controls="feature-demo-panel"]'));
   const mobile=panel.querySelector('picture source');
   if(mobile) assert.ok(fs.existsSync(path.join(root,'dist',mobile.getAttribute('srcset'))));
   if(tab==='letras')assert.ok(panel.querySelector('a[href="https://help.playworship.app/#freeshow"]'));
   assert.equal(photo.getAttribute('src'),'/assets/captures/'+tab+'.webp');
   assert.ok(photo.alt && fs.existsSync(path.join(root,'dist',photo.getAttribute('src'))));
   assert.equal(panel.querySelector('.capture-link').href,photo.src);
   assert.equal(Boolean(panel.querySelector('.recording-link')),Boolean(clip));
  });
  if (clip) await checkRecording('.feature-demo-figure',clip);
 }
 for(const [key,tab] of [['Home','setlists'],['End','ecualizador']]){
  d.querySelector('.demo-tabs').dispatchEvent(new w.KeyboardEvent('keydown',{key,bubbles:true}));await delay();
  test('Keyboard '+key+' selects '+tab,()=>assert.equal(d.querySelector('#demo-tab-'+tab).getAttribute('aria-selected'),'true'));
 }
 test('Free storage and PlayCloud version history are distinct',()=>{
   const plans=d.querySelectorAll('.plan-card');
   assert.match(plans[0].textContent,/300 MB/);
   assert.doesNotMatch(plans[0].textContent,/Historial de versiones/);
   for(const i of [1,2])assert.match(plans[i].textContent,/Historial de versiones de ajustes/);
   assert.match(d.querySelector('#faq').textContent,/cuota especial/);
 });

 test('Review preserves explicit Paddle Sandbox controls',()=>{assert.equal(d.querySelectorAll('.plan-card').length,3);assert.equal([...d.querySelectorAll('button.plan-btn')].filter(a=>a.textContent.includes('Sandbox')).length,2);assert.match(d.querySelector('.sandbox-label').textContent,/Sin cargos reales/);});
 if (manifest) {
  test('Preview snapshot supplies verified desktop installer links',()=>{
   assert.equal(d.querySelector('.download-fallback'),null);
   for(const id of ['windows','macos']){
    const installer=d.querySelector('[data-installer="'+id+'"]');
    assert.equal(installer.querySelector('.download-file').href,manifest.platforms[id].url);
   }
  });
 } else {
  test('Fallback installers retain an accessible warning',()=>assert.ok(d.querySelector('.download-fallback[role="status"]')?.textContent.trim()));
 }
 test('Store, installer, and Mac beta links remain distinct',()=>{
  assert.equal(d.querySelectorAll('.download-card .platform-download').length,4);
  assert.equal(d.querySelectorAll('.platform-release-notes[href="https://help.playworship.app/#novedades"]').length,4);
  for (const link of d.querySelectorAll('.platform-release-notes')) assert.match(link.textContent,/Notas de versión/);
  assert.equal(d.querySelector('.download-options').open,false);
  assert.match(d.querySelector('#descargas-macos .platform-download').href,/^https:\/\/apps\.apple\.com\//);
  assert.match(d.querySelector('#descargas-ios .platform-download').href,/^https:\/\/apps\.apple\.com\//);
  assert.match(d.querySelector('[data-installer="macos"] .download-file').href,/\.pkg$/);
  assert.equal(d.querySelector('[data-installer="macos"] .download-extra').href,'https://testflight.apple.com/join/TsUWWH1r');
 });
 test('Review tax wording agrees across landing and price page',()=>{assert.ok(!d.querySelector('.pricing-note').textContent.includes('base'));assert.ok(!fs.readFileSync(path.join(root,'dist/precios.html'),'utf8').includes('precios base'));assert.ok(fs.readFileSync(path.join(root,'public/precios.html'),'utf8').includes('precios base'));});
 test('Preview cache and QA frame fingerprints prevent stale review',()=>{const config=JSON.parse(fs.readFileSync(path.join(root,'firebase.preview.json'),'utf8'));assert.ok(config.hosting.headers[0].headers.some(h=>h.key==='Cache-Control'&&h.value==='no-store'));const frame=fs.readFileSync(path.join(root,'dist/review-qa.html'),'utf8');assert.ok(!frame.includes('__PREVIEW_BUILD__'));assert.equal((frame.match(/&amp;build=/g)||[]).length,3);});
 const menu=d.querySelector('.header-menu-toggle');
 test('Mobile menu starts hidden',()=>{assert.equal(menu.getAttribute('aria-expanded'),'false');assert.ok(d.getElementById('mobile-menu').hidden);});
 menu.click();await delay();test('Mobile menu opens with synchronized ARIA',()=>{assert.equal(menu.getAttribute('aria-expanded'),'true');assert.equal(d.getElementById('mobile-menu').hidden,false);});
 d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await delay();test('Escape closes menu and restores focus',()=>{assert.equal(menu.getAttribute('aria-expanded'),'false');assert.equal(d.activeElement===menu,true);});
 menu.click();await delay();d.querySelector('#mobile-menu a').click();await delay();test('Menu navigation dismisses menu',()=>assert.equal(menu.getAttribute('aria-expanded'),'false'));
 const annual=[...d.querySelectorAll('.billing-option')].find(b=>b.textContent.includes('Anual'));annual.click();await delay();test('Annual prices and pressed states update',()=>{assert.equal(annual.getAttribute('aria-pressed'),'true');assert.match(d.querySelectorAll('.plan-price')[1].textContent,/59,99/);assert.match(d.querySelectorAll('.plan-price')[2].textContent,/89,99/);});
 const monthly=[...d.querySelectorAll('.billing-option')].find(b=>b.textContent==='Mensual');monthly.click();await delay();test('Monthly toggle restores original prices',()=>{assert.equal(monthly.getAttribute('aria-pressed'),'true');assert.match(d.querySelectorAll('.plan-price')[1].textContent,/5,99/);});
 test('Footer has all four platform labels',()=>{const t=d.querySelector('.footer-bottom').textContent;for(const x of ['Windows','macOS','Android','iPhone y iPad'])assert.ok(t.includes(x));});
 test('FAQ uses native keyboard-accessible details',()=>{assert.equal(d.querySelectorAll('.faq-item').length,9);for(const f of d.querySelectorAll('.faq-item'))assert.equal(f.firstElementChild.tagName,'SUMMARY');});
 test('Local price and legal pages are included',()=>{for(const a of d.querySelectorAll('a[href^="/legal"],a[href="/precios.html"]'))assert.ok(fs.existsSync(path.join(root,'public',a.getAttribute('href'))));});
 test('External new-tab links include opener protection',()=>{for(const a of d.querySelectorAll('a[target="_blank"]'))assert.ok(a.rel.includes('noopener'));});
 const out={configuration:{url:process.env.PLAYWORSHIP_QA_URL || 'https://preview.invalid',snapshot:!!process.env.PLAYWORSHIP_QA_USE_MANIFEST},type:'DOM and file checks; not rendered browser QA',bundle:html.match(/src="([^"]+\.js)"/)[1],checks,notRun:['Desktop and mobile rendered layout','Browser keyboard and touch interactions','Real download transfers','Checkout/backend purchase flow']};
 fs.writeFileSync(path.join(root,'qa/results.json'),JSON.stringify(out,null,2));console.log(JSON.stringify(out,null,2));dom.window.close();
})().catch(e=>{console.error(e);process.exit(1)});
