(function () {
  'use strict';
  var id = 'G-T5ZSHD3VT0';
  var key = 'playworship.analytics-consent.v1';
  var allowed = ['playworship.app', 'www.playworship.app', 'play-worship.web.app', 'play-worship.firebaseapp.com'];
  if (allowed.indexOf(location.hostname) === -1) return;
  var blocked = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  var choice = null;
  try { choice = localStorage.getItem(key); } catch (_) {}
  if (choice !== 'granted' && choice !== 'denied') choice = null;
  var loaded = false;
  window['ga-disable-' + id] = true;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  function cleanUrl(value) {
    try { var url = new URL(value); return url.origin + url.pathname; } catch (_) { return ''; }
  }
  // Keep attribution in memory. Never forward arbitrary query values or click IDs.
  function campaign() {
    var query = new URL(location.href).searchParams;
    var source = (query.get('utm_source') || '').toLowerCase();
    var medium = (query.get('utm_medium') || '').toLowerCase();
    var name = (query.get('utm_campaign') || '').toLowerCase();
    if (!/^(facebook|instagram|tiktok|youtube|google|bing|whatsapp|telegram|newsletter|playworship)$/.test(source) ||
        !/^(social|organic_social|paid_social|cpc|organic|email|referral|video|qr)$/.test(medium)) return {};
    var tags = { campaign_source: source, campaign_medium: medium };
    if (/^pw_[a-z][a-z0-9_-]{0,38}$/.test(name)) tags.campaign_name = name;
    return tags;
  }
  function originLabel(tags) {
    if (tags.campaign_source) return tags.campaign_source;
    if (!document.referrer) return 'direct_or_unknown';
    var host;
    try { host = new URL(document.referrer).hostname; } catch (_) { return 'direct_or_unknown'; }
    if (/(^|\.)google\.(com|[a-z]{2}|com?\.[a-z]{2})$/.test(host)) return 'google';
    if (host === 'youtu.be') return 'youtube';
    var ref = host.match(/(?:^|\.)(facebook|instagram|tiktok|youtube|bing|whatsapp)\.com$/);
    if (ref) return ref[1];
    if (/(^|\.)playworship\.app$/.test(host)) return 'internal';
    return 'other_referral';
  }
  function trackDownload(event) {
    if (!loaded || blocked || choice !== 'granted' || event.defaultPrevented ||
        event.button !== (event.type === 'auxclick' ? 1 : 0)) return;
    var link = event.target.closest && event.target.closest('a[data-download][href]');
    if (!link) return;
    var destination = link.dataset.download;
    if (!/^(microsoft_store|mac_app_store|google_play|app_store|windows_x64|windows_x86|macos_pkg|android_apk|testflight)$/.test(destination)) return;
    gtag('event', 'download_click', {
      send_to: id,
      download_destination: destination,
      download_origin: originLabel(tags),
      page_location: cleanUrl(location.href),
      page_referrer: cleanUrl(document.referrer)
    });
  }
  var tags = {};
  document.addEventListener('click', trackDownload);
  document.addEventListener('auxclick', trackDownload);
  function eraseCookies() {
    document.cookie.split(';').forEach(function (item) {
      var name = item.split('=')[0].trim();
      if (!/^_ga(?:_|$)/.test(name)) return;
      ['', location.hostname, '.' + location.hostname, '.playworship.app'].forEach(function (domain) {
        document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax; Secure' + (domain ? '; Domain=' + domain : '');
      });
    });
  }
  function update(value) {
    choice = value;
    try { localStorage.setItem(key, value); } catch (_) {}
    var permitted = value === 'granted' && !blocked;
    window['ga-disable-' + id] = !permitted;
    gtag('consent', 'update', { analytics_storage: permitted ? 'granted' : 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    if (!permitted) { eraseCookies(); return; }
    if (loaded) return;
    loaded = true;
    gtag('js', new Date());
    tags = campaign();
    gtag('config', id, Object.assign({}, tags, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: cleanUrl(location.href), page_referrer: cleanUrl(document.referrer), page_title: 'PlayWorship' }));
    gtag('event', 'page_view', { page_location: cleanUrl(location.href), page_referrer: cleanUrl(document.referrer), page_title: 'PlayWorship' });
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(script);
  }
  function mount() {
    var style = document.createElement('style');
    style.textContent = [
      '#pw-consent{position:fixed;z-index:10000;bottom:12px;left:12px;right:12px;max-width:540px;max-height:calc(100% - 24px);overflow:auto;padding:16px;background:#202725;color:#fff;border:1px solid #60726a;border-radius:16px;box-shadow:0 8px 32px #0005;font:14px/1.45 system-ui,sans-serif;box-sizing:border-box}',
      '#pw-consent[hidden],#pw-privacy-settings[hidden]{display:none}',
      '#pw-consent p{color:inherit;margin:0 0 10px;font-size:inherit;line-height:inherit}',
      '#pw-consent a{color:#a0efbd;text-decoration:underline}',
      '#pw-consent strong{font-size:16px;color:inherit}',
      '#pw-consent-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}',
      '#pw-consent button{font:inherit;line-height:1.25;cursor:pointer;border:1px solid #9cad9f;border-radius:9px;min-height:44px;padding:7px;background:#202725;color:#fff}',
      '#pw-consent button:hover{background:#313b37}',
      '#pw-consent button:focus-visible,#pw-privacy-settings:focus-visible{outline:3px solid #239955;outline-offset:3px}',
      '#pw-consent button:disabled{opacity:.6;cursor:default}',
      '#pw-privacy-settings{display:block;position:static;margin:0 auto 14px;min-height:44px;padding:8px 14px;background:transparent;color:inherit;cursor:pointer;font:14px system-ui,sans-serif;border:0;text-decoration:underline;text-underline-offset:3px}',
      '@media(max-width:480px){#pw-consent{font-size:13px;padding:13px}#pw-consent p{margin-bottom:7px}}'
    ].join('');
    document.head.appendChild(style);
    var panel = document.createElement('section');
    panel.id = 'pw-consent';
    panel.setAttribute('aria-label', 'Preferencias de cookies');
    var heading = document.createElement('p');
    var title = document.createElement('strong');
    title.textContent = 'Usamos cookies';
    heading.appendChild(title);
    var text = document.createElement('p');
    text.textContent = 'Puedes aceptar o rechazar las cookies opcionales que usamos para analizar las visitas y los clics de descarga. Consulta nuestra ';
    var link = document.createElement('a');
    link.href = '/legal/privacidad.html';
    link.textContent = 'Política de privacidad';
    text.appendChild(link);
    var actions = document.createElement('div');
    actions.id = 'pw-consent-actions';
    var deny = document.createElement('button');
    deny.type = 'button';
    deny.textContent = 'Rechazar opcionales';
    var allow = document.createElement('button');
    allow.type = 'button';
    allow.textContent = 'Aceptar cookies';
    if (blocked) {
      allow.disabled = true;
      var notice = document.createElement('p');
      notice.textContent = 'Respetamos la señal de no rastrear de tu navegador: la analítica está desactivada.';
      panel.appendChild(notice);
    }
    var settings = document.createElement('button');
    settings.id = 'pw-privacy-settings';
    settings.type = 'button';
    settings.textContent = 'Configurar cookies';
    settings.setAttribute('aria-controls', panel.id);
    var reopened = false;
    function close(value) {
      update(value);
      panel.hidden = true;
      settings.hidden = false;
      settings.setAttribute('aria-expanded', 'false');
      // Keep the visitor at the current section when dismissing the first prompt.
      if (reopened) settings.focus({ preventScroll: true });
    }
    deny.addEventListener('click', function () { close('denied'); });
    allow.addEventListener('click', function () { close('granted'); });
    settings.addEventListener('click', function () { reopened = true; panel.hidden = false; settings.hidden = true; settings.setAttribute('aria-expanded', 'true'); deny.focus(); });
    actions.appendChild(deny);
    actions.appendChild(allow);
    panel.appendChild(heading);
    panel.appendChild(text);
    panel.appendChild(actions);
    panel.hidden = choice !== null;
    settings.hidden = !panel.hidden;
    settings.setAttribute('aria-expanded', String(!panel.hidden));
    document.body.appendChild(panel);
    document.body.appendChild(settings);
  }
  if (choice) update(choice);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
}());
