// The ☰ menu, top left of the map: Themes (more coming), Settings (how the page behaves: clock and text size; map
// layers stay on their buttons),
// and About (what's new, Discord, copyright, disclaimers, data credits, privacy).
(function () {
  const wrap = document.querySelector('.map-wrap');
  if (!wrap || document.body.classList.contains('tv')) return;
  const $ = (s, r = document) => r.querySelector(s);
  const store = { get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } } };
  const build = (document.querySelector('script[src*="app.js?v="]')?.src.match(/v=(\d{12})/) || [])[1];
  const buildText = build ? `${build.slice(0, 4)}-${build.slice(4, 6)}-${build.slice(6, 8)} ${build.slice(8, 10)}:${build.slice(10, 12)} UTC` : '';

  // what's new: newest first, in plain words (add one whenever something people would notice goes out)
  // (kept general on purpose: a line of what got better, not every detail)
  const NEWS = [
    ['Jan 1', 'Weather stops raining on sunny days, and the radar is back.'],
    ['Jan 1', 'Bus holidays now show up, so you know when there’s no service.'],
    ['Dec 27', 'Aircraft tracking repaired.'],
    ['Dec 21', 'Hoquiam gets its own view, and TV mode scrolls smoother and is easier on screens.'],
    ['Dec 21', 'Sharper weather radar again, and it steps aside when you zoom in close.'],
    ['Dec 21', 'Sorry: during Sunday’s snow the map didn’t warn about icy roads the way it should have. Winter weather and other driving hazards now show in a banner across the top of the map, and icy spots show up sooner.'],
    ['Nov 14', 'Slow traffic now shows on a lot more roads, downtowns included.'],
    ['Nov 12', 'Slow traffic now shows on the roads: a faint yellow line for a little slow, a colored one with a turtle for really slow.'],
    ['Nov 11', 'Possible slowdowns now show up on the map: a little turtle where traffic has been crawling.'],
    ['Nov 7', 'Power outages from the PUD now show on the map and in the PERIL tab.'],
    ['Nov 6', 'Smoother weather radar up close, highs and lows in the weather tab, and boats with their transponders off show up in gray.'],
    ['Oct 30', 'When a train’s spotted, the map says so for a while.'],
    ['Oct 30', 'Aircraft landing at Bowerman or the hospital settle in instead of flying on past, and show up as landed there (one plane and one helicopter icon each) until they take off, for up to a week.'],
    ['Oct 30', 'The rail activity warning only pops up for car carriers now, so it isn’t on all day.'],
    ['Oct 28', 'Aircraft glide smoothly between updates instead of hopping, and more Army helicopters get named.'],
    ['Oct 27', 'Following a bus on a phone is tidier: nothing on top of the banner or the bottom sheet.'],
    ['Oct 26', 'Bus routes follow the streets buses really use, and buses heading home at night don’t wander off.'],
    ['Oct 26', 'Road closures with set hours only show closed during them.'],
    ['Oct 20', 'Big ships at the dock show up big.'],
    ['Oct 16', 'Airliners overhead, if you want them (Map Layers in the menu).'],
    ['Oct 15', 'Buses stay on their routes better, and the map runs lighter on phones.'],
    ['Oct 13', 'Bus stops and bridge alerts behave better.'],
    ['Oct 7', 'A menu, and handy little extras around the map.'],
    ['Oct 6', 'Weather effects, buses, boats and your location look and behave better.'],
    ['Oct 5', 'More to see in the 3D bus view, and parks and landmarks on the map.'],
    ['Oct 4', 'More about the boats in the harbor.'],
    ['Since Sept 29', 'Roads, bridges, buses, boats, weather and more around Grays Harbor, live on one map.']
  ];
  const DISCORD = 'https://discord.gg/M7AbfBuTsn';

  // one-time notice (Dec 21): shown once per device on load, until Dec 28; tap OK (or anywhere outside) to close
  const NOTICE = { id: 'dec21-snow', until: Date.parse('2026-12-28T00:00:00-08:00'), title: 'A NOTE FROM HARBOR TRAFFIC',
    text: 'Sorry: during Sunday’s snow the map didn’t warn about icy roads the way it should have. Winter weather and other driving hazards now show in a banner across the top of the map, and icy spots show up sooner.' };
  try {
    if (Date.now() < NOTICE.until && localStorage.getItem('ht.notice') !== NOTICE.id) {
      const pop = document.createElement('div');
      pop.className = 'notice-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Notice');
      pop.innerHTML = `<div class="np-card"><div class="menu-title">${NOTICE.title}</div><p>${NOTICE.text}</p><button type="button" class="np-ok">OK</button></div>`;
      const close = () => { pop.remove(); try { localStorage.setItem('ht.notice', NOTICE.id); } catch {} };
      pop.addEventListener('click', (e) => { if (e.target === pop || e.target.closest('.np-ok')) close(); });
      wrap.append(pop);
    }
  } catch {}

  const btn = document.createElement('button');
  btn.className = 'menu-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Menu'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5 H17 M3 10 H17 M3 15 H17" stroke="currentColor" stroke-width="2"/></svg>';
  const panel = document.createElement('div');
  panel.className = 'menu-panel'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Menu');
  wrap.append(btn, panel);

  // the map layers: the same switches as the row of layer buttons (which can be hidden, for more map on a phone)
  const LAYERS = [['#btnRoads', 'ROADS'], ['#btnRadar', 'RADAR'], ['#btnFx', 'WEATHER EFFECTS'], ['#btnVessels', 'SHIPS'], ['#btnAir', 'AIRCRAFT'], ['#btnBus', 'BUSES']];
  const hideTools = () => { try { return localStorage.getItem('ht.hideTools') === '1'; } catch { return false; } };
  document.body.classList.toggle('hide-tools', hideTools());
  const row = (id, label, extra = '') => `<button type="button" class="menu-row" data-go="${id}">${label}<span>${extra || '›'}</span></button>`;
  const back = '<button type="button" class="menu-back" data-go="main">‹ BACK</button>';
  const pages = {
    main: () => `<div class="menu-title">HARBOR TRAFFIC</div>${row('layers', 'MAP LAYERS')}${row('themes', 'THEMES')}${row('settings', 'SETTINGS')}${row('about', 'ABOUT')}`,
    layers: () => `${back}<div class="menu-title">MAP LAYERS</div>
      ${LAYERS.map(([sel, label]) => `<button type="button" class="menu-row" data-layer="${sel}">${label}<span>${$(sel)?.classList.contains('on') ? 'ON' : 'OFF'}</span></button>`
        + (sel === '#btnAir' && window.htAirliners ? `<button type="button" class="menu-row" data-set="airliners">&nbsp;&nbsp;AIRLINERS TOO<span>${window.htAirliners.get() ? 'ON' : 'OFF'}</span></button>` : '')).join('')}
      <button type="button" class="menu-row" data-set="tools">LAYER BUTTONS ON THE MAP<span>${hideTools() ? 'HIDDEN' : 'SHOWN'}</span></button>`,
    themes: () => `${back}<div class="menu-title">THEMES</div>
      <div class="menu-opt on">✓ HARBOR NIGHT <small>THE CURRENT LOOK</small></div>
      <div class="menu-opt soon">NORMAL <small>COMING SOON</small></div>
      <div class="menu-opt soon">KAWAII <small>COMING SOON</small></div>`,
    settings: () => {
      const on = (b) => (b ? 'ON' : 'OFF');
      return `${back}<div class="menu-title">SETTINGS</div>
      <button type="button" class="menu-row" data-set="clock">CLOCK<span>${window.htClock24 ? '24-HOUR' : '12-HOUR'}</span></button>
      <button type="button" class="menu-row" data-set="big">BIGGER TEXT<span>${on(store.get('ht.bigText'))}</span></button>`;
    },
    about: () => `${back}<div class="menu-title">ABOUT</div>
      <p class="menu-p">Roads, bridges, buses, boats and weather around Grays Harbor, live, on one map.</p>
      ${buildText ? `<p class="menu-p dim">VERSION ${buildText}</p>` : ''}
      ${row('news', "WHAT'S NEW")}
      <button type="button" class="menu-row" data-discord>JOIN THE DISCORD<span>↗</span></button>
      ${row('legal', 'COPYRIGHT & DISCLAIMERS')}${row('credits', 'DATA & CREDITS')}${row('privacy', 'PRIVACY')}`,
    news: () => `<button type="button" class="menu-back" data-go="about">‹ ABOUT</button><div class="menu-title">WHAT'S NEW</div>
      ${NEWS.map(([d, t]) => `<div class="menu-news"><b>${d.toUpperCase()}</b><span>${t}</span></div>`).join('')}`,
    legal: () => `<button type="button" class="menu-back" data-go="about">‹ ABOUT</button><div class="menu-title">COPYRIGHT & DISCLAIMERS</div>
      <p class="menu-p">© 2026 Harbor Events · harborevents.org. All rights reserved.</p>
      <p class="menu-p">Harbor Traffic is an independent project. It isn't affiliated with or endorsed by WSDOT, Grays Harbor Transit, the Port of Grays Harbor, NOAA, the National Weather Service or anyone else whose information it shows.</p>
      <p class="menu-p">Everything here can be delayed, incomplete or wrong. Check official sources, and what's in front of you, before making travel or safety decisions. Don't use it while driving.</p>
      <p class="menu-p">Bus times, lateness and "not in service" come from Grays Harbor Transit's public tracker and are our own reading of it. Train hints are educated guesses from the ships in port, not a train feed. Bridge openings and weather effects are approximate.</p>
      <p class="menu-p dim">Map data © OpenStreetMap contributors. Photos belong to their photographers, credited where shown.</p>`,
    credits: () => `<button type="button" class="menu-back" data-go="about">‹ ABOUT</button><div class="menu-title">DATA & CREDITS</div>
      <ul class="menu-list">
        <li>Roads, alerts, cameras, travel times, bridges: WSDOT</li>
        <li>Weather, alerts, radar: NOAA / National Weather Service</li>
        <li>Tides: NOAA Tides &amp; Currents · Rivers: NOAA National Water Prediction Service</li>
        <li>Earthquakes: USGS</li>
        <li>Buses: Grays Harbor Transit's public tracker and published schedule</li>
        <li>Boats: AIS, via aisstream.io</li>
        <li>Aircraft: community ADS-B feeds and OpenSky Network</li>
        <li>Map: OpenStreetMap contributors, tiles by OpenFreeMap</li>
        <li>Boat and aircraft photos: their photographers (Wikimedia Commons, credited on each). Aircraft photos show the same type, for reference, never the actual aircraft</li>
      </ul>`,
    privacy: () => `<button type="button" class="menu-back" data-go="about">‹ ABOUT</button><div class="menu-title">PRIVACY</div>
      <p class="menu-p">No accounts, no ads, no tracking cookies.</p>
      <p class="menu-p">Your location, if you turn it on, stays on your device: it's used only to show you on the map and to notice when you're riding a bus.</p>
      <p class="menu-p">To count how many people are watching, each open page sends a random code every couple of minutes. It isn't tied to you or your device. With it go how long the page has been on screen and how many times each kind of thing was tapped (like "a bus" or "a camera", never which one or where), kept for 60 days for the site's own visit totals.</p>
      <p class="menu-p">Settings like 12/24-hour time are saved in your browser only.</p>`
  };
  let page = 'main';
  const show = (p) => { page = p; panel.innerHTML = pages[p](); panel.scrollTop = 0; };
  const open = (v) => { panel.hidden = !v; btn.classList.toggle('on', v); btn.setAttribute('aria-expanded', String(v)); if (v) show('main'); };
  btn.addEventListener('click', () => open(panel.hidden));
  panel.addEventListener('click', (e) => {
    // (a tap inside never counts as "outside", even after the page it was on has been swapped out)
    e.stopPropagation();
    const go = e.target.closest('[data-go]'); if (go) return show(go.dataset.go);
    const set = e.target.closest('[data-set]');
    if (set && set.dataset.set === 'airliners') { window.htAirliners?.set(!window.htAirliners.get()); return show(page); }
    if (set && set.dataset.set === 'tools') {
      const hide = !hideTools();
      try { if (hide) localStorage.setItem('ht.hideTools', '1'); else localStorage.removeItem('ht.hideTools'); } catch {}
      document.body.classList.toggle('hide-tools', hide);
      return show(page);
    }
    if (set) { $(({ clock: '#clockFmt', big: '#btnBig' })[set.dataset.set] || '#none')?.click(); return setTimeout(() => show('settings'), 50); }
    const layer = e.target.closest('[data-layer]');
    if (layer) { $(layer.dataset.layer)?.click(); return setTimeout(() => show('layers'), 50); }
    if (e.target.closest('[data-discord]') && confirm('Open the Harbor Events Discord in a new tab?')) window.open(DISCORD, '_blank', 'noopener');
  });
  // (only a real tap outside closes it: a setting works by pressing the page's own button for you, which isn't one)
  document.addEventListener('click', (e) => { if (e.isTrusted && !panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) open(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { open(false); btn.focus(); } });
})();
