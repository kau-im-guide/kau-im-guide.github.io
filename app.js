(() => { // kept in its own box, so names used by browser extensions cannot clash with ours
const $ = id => document.getElementById(id), KEY = 'kau-im-guide-v1';
const ALL = SYSTEMS.flatMap(s => s.lectures.map(l => l[0]));
// Progress lives in this browser only.
let st = { done: {} };
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && typeof o.done === 'object' && o.done) st = o; } catch (e) {}
SCENE.colors = SCENE.hex ? SYSTEMS.map(s => SCENE.hex(s.color)) : [];
const count = s => s.lectures.filter(l => st.done[l[0]]).length;

{ let a = 0; const small = .16, tot = MARKS.reduce((n, m) => n + Math.max(m[2], small * 16), 0); SCENE.edges = [...MARKS.map(m => { const r = a; a += Math.max(m[2], small * 16) / tot * 2 * Math.PI; return r; }), 2 * Math.PI]; }
$('mark-rows').innerHTML = MARKS.map(m => `<li><a style="--k:${Math.sqrt(m[2]).toFixed(2)}" href="${m[3] || '#open-' + m[0]}"><b>${m[1]}</b><i>${m[2]}<small>%</small></i></a></li>`).join('');
let hold = false;
const pick = i => { SCENE.sel = i; typeof mk !== 'undefined' && mk.aim($('mark-rows').querySelectorAll('a')[i]); };
[...$('mark-rows').querySelectorAll('a')].forEach((a, i) => { for (const e of ['pointerenter', 'focus']) a.addEventListener(e, () => { hold = true; pick(i); }); for (const e of ['pointerleave', 'blur']) a.addEventListener(e, () => { hold = false; }); });
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) setInterval(() => { if (!hold && Math.abs(SCENE.at - 1) < .4) pick((SCENE.sel + 1) % MARKS.length); }, 2200);

// Lists of glass bubbles. A row with a link opens it, a row with an empty link says the file is not up yet.
const it = ([t, p, c, u]) => { const inner = `<div><b>${t}</b><span>${p}</span></div>`, st = c ? ` style="--c:${c}"` : '', dot = c ? '<i></i>' : '';
  return u ? `<a class="it${c ? ' dot' : ''}"${st} href="${u}"${u[0] === '#' ? '' : ' target="_blank" rel="noopener"'}>${dot}${inner}<u>${u[0] === '#' ? '' : 'Open'}</u></a>` : `<div class="it${c ? ' dot' : ''}"${st}>${dot}${inner}${u === '' ? '<u class="soon">Coming soon</u>' : ''}</div>`; };
const lists = L => L.map(([t, p, rows]) => `<section>${t ? `<h3>${t}</h3>` : ''}${p ? `<p class="tx">${p}</p>` : ''}<div class="bw"><div class="bl${rows.some(r => r[1].length > 62) ? ' one' : ''}">${rows.map(it).join('')}</div></div></section>`).join('');
const facts = F => F ? `<dl class="facts">${F.map(([n, t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`).join('')}</dl>` : '';
const PAGES = {};
for (const [id, short, pct, page, name = short] of MARKS) if (!page) { const r = READ[id]; PAGES[id] = () => `<div class="ttl"><h2 id="r-title" tabindex="-1">${name}</h2><i>${pct}<small>%</small></i></div><p class="in">${r.intro}</p>${facts(r.facts)}${lists(r.lists)}`; }
const bubbles = el => { for (const b of el.querySelectorAll('.bw')) { const l = makeLens(b, '.it', edge, 12); l.aim(b.querySelector('.it')); } };

// Full pages: #go-tracker, #go-tracker-cardiology, #go-clinics, #go-clinics-monday, #go-guide, #go-crash, #go-files, #go-short, #go-logbook
const TABS = [['guide', 'Study guide'], ['crash', 'Crash course'], ['short', 'Short case'], ['logbook', 'Logbook'], ['files', 'Files']];
let cat = '';
// Glass menus. A trigger with aria-expanded sits next to its .menu; one is open at a time.
const menu = (id, items, attr) => `<div class="menu" id="${id}" ${attr} hidden><s></s>${items}</div>`;
let open = null;
const glow = it => { const h = open?.m.querySelector('s'); if (!h) return; h.style.opacity = it ? 1 : 0; if (it) h.style.cssText += `;transform:translate(${it.offsetLeft}px,${it.offsetTop}px);width:${it.offsetWidth}px;height:${it.offsetHeight}px`; };
function openMenu(b, m, focus) { if (open?.m === m) return; shutMenu(); open = { b, m }; m.hidden = false; b.setAttribute('aria-expanded', 'true'); shape(); const its = [...m.querySelectorAll('a,button')], on = its.find(x => x.dataset.c === undefined ? x.hash === location.hash : x.dataset.c === cat); its.forEach(x => x.toggleAttribute('data-on', x === on)); glow(on); if (focus) (on || its[0]).focus({ preventScroll: true });
  // Make room below for a long list by letting the bar ride up to the top.
  if (m.id === 'm-cat') { const w = m.parentNode, low = w.getBoundingClientRect().bottom + 22 + m.offsetHeight - innerHeight, up = w.getBoundingClientRect().top - parseFloat(getComputedStyle(w).top); if (low > 0 && up > 0) scrollBy({ top: Math.min(low, up), behavior: CALM ? 'auto' : 'smooth' }); } }
function shutMenu(back) { if (!open) return; const { b, m } = open; open = null; m.hidden = true; if (m.id === 'm-cat') { wideY = scrollY; shape(); } b.setAttribute('aria-expanded', 'false'); if (back) b.focus({ preventScroll: true }); }
document.addEventListener('click', e => { const b = e.target.closest('.pickr,.dd>button'); if (b) { const m = b.id === 'c-cat' ? $('m-cat') : b.nextElementSibling; if (open?.m === m && !(b.dataset.hov && e.detail)) shutMenu(); else openMenu(b, m, !e.detail); return; } if (open && (!open.m.contains(e.target) || e.target.closest('a'))) shutMenu(); });
document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && open) { const it = e.target.closest('.menu a,.menu button'); if (it) glow(it); } });
document.addEventListener('focusin', e => { if (open?.m.contains(e.target)) glow(e.target.closest('a,button')); });
document.addEventListener('keydown', e => { if (!open) return; const its = [...open.m.querySelectorAll('a,button')], i = its.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (e.key === 'Escape') { e.preventDefault(); shutMenu(true); } else if (e.key === 'Tab') shutMenu(); else if (d) { e.preventDefault(); its[(i + d + its.length) % its.length].focus(); } });
const view = $('view'), home = $('home'), root = document.documentElement;
const VIEWS = {
  tracker(sub) {
    const s = SYSTEMS.find(x => x.id === sub);
    return `<div class="tk${s ? ' open' : ''}"><div class="hd"><h1 tabindex="-1">Lecture tracker</h1><p class="sum"><b id="v-done"></b> of ${ALL.length} done</p></div>
    <div class="orbs">${SYSTEMS.map((x, i) => `<a class="orb" style="--c:${x.color}" href="#go-tracker${x === s ? '' : '-' + x.id}" data-i="${i}" ${x === s ? 'aria-current="true"' : ''}><i class="cell"></i><b>${x.name}</b><span></span></a>`).join('')}</div>
    ${s ? `<section class="panel"><div class="ph"><div><h2>${s.name}</h2><p id="p-count"></p><a class="x all" href="#go-tracker">All systems</a></div><i class="dock"></i></div><div class="lecw" style="--c:${s.color}"><div class="lecs">${s.lectures.map(([id, n, q, rev]) => `<label class="lec"><input type="checkbox" id="t-${id}" ${st.done[id] ? 'checked' : ''}><div><b>${n}</b><span class="y${YIELD(q)}">${{ h: 'High yield', m: 'Medium yield', l: 'Low yield', n: rev ? 'Content under review' : 'Not in the question bank' }[YIELD(q)]}</span></div>${q ? `<i class="qn" style="--k:${q}" role="img" aria-label="${q} question${q > 1 ? 's' : ''}">${q}<small>Q${q > 1 ? 's' : ''}</small></i>` : ''}</label>`).join('')}</div></div><p class="note">Qs is how many questions the question bank has on that lecture. 30 or more is high yield, 15 to 29 is medium, under 15 is low. A lecture with no number is on this year’s list but not in the bank.</p></section>` : ''}</div>`;
  },
  clinics() {
    return `<div class="cl"><div class="hd"><h1 tabindex="-1">Clinics</h1></div>
    <aside><i class="dock"></i><div class="dn"><h2 id="c-day"></h2><p id="c-num"></p></div>
      <nav class="cds" aria-label="Days">${WEEK.map((x, i) => `<a class="cd" href="#go-clinics-${x.day.toLowerCase()}" aria-label="${x.day}"><i class="cell"></i><b>${x.day.slice(0, 3)}</b><span></span></a>`).join('')}</nav></aside>
    <section class="gl"><div class="cwrap" id="cwrap"><div class="cbar" id="cbar"><button class="mini" id="mini" aria-label="Search and filter"><svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.8"/><path d="M13 13l4.6 4.6"/></svg><b></b><span></span></button><nav aria-label="Jump to a day">${WEEK.map(x => `<a class="dy" href="#go-clinics-${x.day.toLowerCase()}" aria-label="${x.day}">${x.day.slice(0, 3)}</a>`).join('')}</nav>
      <div class="q"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.8"/><path d="M13 13l4.6 4.6"/></svg><input type="search" id="c-q" placeholder="Doctor or clinic" aria-label="Search by doctor or clinic" autocomplete="off"></div>
      <button id="c-cat" class="pickr" aria-haspopup="listbox" aria-expanded="false"><span>All specialties</span></button></div>${menu('m-cat', [['', 'All specialties', '#fff'], ...Object.entries(CATS).map(([k, [t, c]]) => [k, t, c])].map(([k, t, c]) => `<button role="option" data-c="${k}" style="--c:${c}"><i></i><b>${t}</b><u>${TRACKS.flat().filter(x => !k || x.cat === k).length}</u></button>`).join(''), 'role="listbox" aria-label="Specialty"')}</div>
    <div id="tracks"></div><p class="note">Two students at most in one room. Arrive at the start of the half-day and introduce yourself, no need to contact the doctor first. Copied from the posted clinic board, and clinics move, so check before you go.</p></section></div>`;
  },
  study(sub) {
    const body = { guide: () => page(GUIDE) + `<section><h3>Case-based learning topics</h3><p class="tx">Interactive sessions. Prepare each one before you go, starting from the complaint.</p><ul class="plain">${GUIDE.cbl.map(t => `<li>${t}</li>`).join('')}</ul></section>`, crash: () => page(CRASH), files: () => page(FILES) }[sub]();
    return shell(sub, body);
  },
  short() { return shell('short', page(SHORT)); },
  logbook() {
    return shell('logbook', page(LOGBOOK, `<section><h3>Procedures to look for</h3><p class="tx"><b id="k-count"></b> of ${LOGBOOK.procs.length} seen. Ticks stay on this device and are only for you. The logbook is what counts.</p><div class="lecw" style="--c:var(--acc)"><div class="lecs">${LOGBOOK.procs.map((n, i) => `<label class="lec"><input type="checkbox" id="t-proc-${i}" ${st.done['proc-' + i] ? 'checked' : ''}><div><b>${n}</b></div></label>`).join('')}</div></div></section>`));
  }
};
// The study pages share a frame: the chrome and the tabs on the side, the text next to it.
const page = (P, extra = '') => `<p class="tx in">${P.intro}</p>${facts(P.facts)}${P.lists.length > 2 && extra ? lists(P.lists.slice(0, 2)) + extra + lists(P.lists.slice(2)) : lists(P.lists) + extra}`;
const shell = (id, body) => `<div class="sd"><aside><i class="dock"></i><nav aria-label="Study pages">${TABS.map(([k, t]) => `<a href="#go-${k}" ${k === id ? 'aria-current="true"' : ''}>${t}</a>`).join('')}</nav></aside><div class="page"><h1 tabindex="-1">${TABS.find(x => x[0] === id)[1]}</h1>${body}</div></div>`;
const parse = h => { const m = /^#go-(tracker|clinics|guide|crash|files|short|logbook)(?:-([a-z]+))?$/.exec(h); return !m ? null : /guide|crash|files/.test(m[1]) ? { page: 'study', sub: m[1] } : { page: m[1], sub: m[2] || '' }; };
// Clinics: every session in the week, in the order it sits on its disc.
const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const TRACKS = WEEK.map((w, d) => [...w.am.map(x => [x, 0]), ...w.pm.map(x => [x, 1])].map(([[doc, name, cat, hand], pm], i) => ({ d, i, pm, doc, name, cat, hand, key: `${w.day}|${doc}|${name}` })));
const today = () => { const d = new Date().getDay(); return d < 5 ? d : 0; };
let day = 0, onKey = '';
const dayOf = sub => { const i = WEEK.findIndex(w => w.day.toLowerCase() === sub); return i < 0 ? today() : i; };
const hits = t => { const q = $('c-q').value.trim().toLowerCase(), c = cat; return (!c || t.cat === c) && `${t.doc} ${t.name} ${CATS[t.cat][0]}`.toLowerCase().includes(q); };
function play(key) { onKey = key; const t = TRACKS[day].find(x => x.key === key); SCENE.disc.on = t ? t.i : -1; }
function disc() { const T = TRACKS[day], f = $('c-q').value.trim() || cat; SCENE.disc.n = T.length; if (SCENE.hex) SCENE.disc.col = T.map(t => SCENE.hex(CATS[t.cat][1])); SCENE.disc.off = T.map(t => !!f && !hits(t));
  view.querySelectorAll('.cd').forEach((a, i) => { const n = TRACKS[i].filter(hits).length; a.querySelector('span').textContent = n; SCENE.scale[i] = i === day || !f || n ? 1 : .42; i === day ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); a.classList.toggle('nil', !n); const y = view.querySelectorAll('.dy')[i]; y.classList.toggle('nil', !n); i === day ? y.setAttribute('aria-current', 'true') : y.removeAttribute('aria-current'); }); }
function tracks(fresh) {
  const f = $('c-q').value.trim() || cat, groups = []; let n = 0;
  for (const T of f ? TRACKS : [TRACKS[day]]) for (const pm of [0, 1]) { const g = T.filter(t => t.pm === pm && hits(t)); if (g.length) groups.push([(f ? WEEK[g[0].d].day + ' ' : '') + (f ? ['morning', 'afternoon'] : ['Morning', 'Afternoon'])[pm], g]); }
  $('tracks').innerHTML = groups.map(([h, g]) => `<h3>${h}</h3><ul>${g.map(t => `<li class="trk" tabindex="0" style="--c:${CATS[t.cat][1]};--n:${n++}" data-k="${esc(t.key)}" data-d="${t.d}"><i></i><div><b>${esc(t.doc)}</b><span>${esc(t.name)}${t.hand ? ' (handwritten on the board)' : ''}</span></div></li>`).join('')}</ul>`).join('')
    || `<p class="none">No clinic matches. Try part of the name, or choose All specialties.</p>`;
  $('tracks').classList.toggle('pop', !!fresh); disc();
  // The glass always rests on a name: the one you were on, or the first in the list.
  const rows = [...view.querySelectorAll('.trk')], li = rows.find(x => x.dataset.k === onKey) || rows.find(x => +x.dataset.d === day) || rows[0]; even(rows);
  play(li && +li.dataset.d === day ? li.dataset.k : ''); cl.aim(li, !cl.lit); edge();
}
// Glass. Chromium browsers can bend what is behind an element, so there the lens sits on top of the
// names and warps them at its rim. Elsewhere it slides underneath the text and stays clear.
const BENDS = !!navigator.userAgentData || !!window.chrome, CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const lenses = document.body.appendChild(Object.assign(document.createElement('div'), { innerHTML: '<svg width="0" height="0" style="position:absolute" aria-hidden="true"></svg>' })).firstChild;
root.classList.toggle('bends', BENDS);
function bend(el, radius, rim, push, before, after) {
  const w = el.offsetWidth, h = el.offsetHeight; if (!BENDS || !w) return;
  const id = `g-${w}-${h}-${rim}`.replace(/\./g, '_');
  if (!document.getElementById(id)) {
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = c.getContext('2d'), im = x.createImageData(w, h), r = Math.min(radius, h / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const px = i + .5 - w / 2, py = j + .5 - h / 2, qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - h / 2 + r, ox = Math.max(qx, 0), oy = Math.max(qy, 0), l = Math.hypot(ox, oy);
      const inside = r - l - Math.min(Math.max(qx, qy), 0), k = Math.pow(Math.max(0, 1 - inside / rim), 2), nx = l ? ox / l : qx > qy ? 1 : 0, ny = l ? oy / l : qx > qy ? 0 : 1, o = (j * w + i) * 4;
      im.data[o] = 127.5 - Math.sign(px) * nx * k * 127; im.data[o + 1] = 127.5 - Math.sign(py) * ny * k * 127; im.data[o + 2] = 128; im.data[o + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    // Red, green and blue bend by slightly different amounts, which gives the rim its colour fringe.
    const ch = (n, m, k) => `<feDisplacementMap in="SourceGraphic" in2="m" scale="${push * k}" xChannelSelector="R" yChannelSelector="G"/><feColorMatrix values="${m}" result="${n}"/>`;
    lenses.insertAdjacentHTML('beforeend', `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>${ch('r', '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0', 1)}${ch('g', '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0', .9)}${ch('b', '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0', .8)}<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/></filter>`);
  }
  el.style.backdropFilter = `${before} url(#${id}) ${after}`; return document.getElementById(id);
}
// Same height for every row, so the glass never has to change shape on the way.
function even(rows, t = $('tracks')) { t.style.removeProperty('--h'); const h = Math.max(0, ...rows.map(x => x.offsetHeight)); if (h) t.style.setProperty('--h', h + 'px'); }
// One piece of glass that glides between the rows of a list. host holds the rows, row is their selector.
const LENS = new Set();
function makeLens(host, row, tick, base = 30) {
  const el = document.createElement('div'); el.className = 'lens'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i></i>'; host.append(el);
  const G = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, s: 1, vs: 0, press: 0, w: 0, h: 0, raf: 0, t: 0, pw: base, pd: base, maps: [] }; let lit = null;
  const go = () => { if (!G.raf) { G.t = 0; G.raf = requestAnimationFrame(glide); } };
  function glide(t) {
    G.raf = 0; if (!el.isConnected) return;
    const dt = Math.min(40, G.t ? t - G.t : 16); G.t = t;
    for (let i = 0, h = dt / 4000; i < 4; i++) {
      G.vx += ((G.tx - G.x) * 54 - G.vx * 12.5) * h; G.vy += ((G.ty - G.y) * 54 - G.vy * 12.5) * h; G.x += G.vx * h; G.y += G.vy * h;
      G.vs += (((G.press ? .955 : 1 + Math.min(.05, Math.hypot(G.vx, G.vy) / 24000)) - G.s) * 420 - G.vs * 20) * h; G.s += G.vs * h;
    }
    // It stretches the way it is moving and thins out the other way, like a drop.
    const ax = Math.abs(G.vx), ay = Math.abs(G.vy), sx = G.s * (1 + Math.min(.1, ax / 9500) - Math.min(.06, ay / 11000)), sy = G.s * (1 + Math.min(.2, ay / 5000) - Math.min(.12, ax / 9000));
    el.style.transform = `translate(${G.x}px,${G.y}px) scale(${sx},${sy})`;
    el.style.setProperty('--a', 300 + G.x * .3 + G.y * .55 + 'deg');
    // It bends hard while it travels and relaxes once it lands, so a name at rest is always clean.
    G.pw += (base + Math.min(100, Math.hypot(G.vx, G.vy) / 5) + (G.press ? 26 : 0) - G.pw) * Math.min(1, dt / 70);
    if (Math.abs(G.pw - G.pd) > .6) { G.pd = G.pw; G.maps.forEach((m, i) => m.setAttribute('scale', (G.pw * [1, .88, .76][i]).toFixed(1))); }
    swell(); tick?.();
    if (Math.abs(G.tx - G.x) + Math.abs(G.ty - G.y) > .1 || ax + ay > 2 || Math.abs(G.vs) > .002 || G.press || G.pw > base + 1) go();
    else { el.style.transform = `translate(${G.tx}px,${G.ty}px)`; G.x = G.tx; G.y = G.ty; G.vx = G.vy = 0; }
  }
  // Names grow as the glass passes over them and settle once it has gone.
  function swell() {
    for (const r of G.rows || []) {
      const k = Math.max(0, 1 - Math.abs(G.x + 4 - r.x) / r.w) * Math.max(0, 1 - Math.abs(G.y + 4 - r.y) / r.h), p = lit ? k * k * (3 - 2 * k) : 0;
      if (Math.abs(p - r.p) > .003 || (p !== r.p && (p === 0 || p === 1))) r.li.style.setProperty('--p', (r.p = p).toFixed(3));
    }
  }
  const me = { el, G, host, row, get lit() { return lit; },
    aim(li, jump) {
      el.hidden = !li; if (li === lit) return;
      lit?.classList.remove('on'); lit = li || null; if (!li) return; li.classList.add('on');
      if (!li.offsetWidth) { G.w = 0; return; }
      const w = li.offsetWidth + 8, h = li.offsetHeight + 8; G.tx = li.offsetLeft - 4; G.ty = li.offsetTop - 4;
      if (w !== G.w || h !== G.h) { if (!G.w) jump = true; G.w = w; G.h = h; el.style.width = w + 'px'; el.style.height = h + 'px'; const rim = Math.min(32, h * .38); G.maps = [...(bend(el, h / 2, rim, 30, '', 'saturate(1.35) brightness(1.16)')?.querySelectorAll('feDisplacementMap') || [])]; G.pd = 0; }
      const old = new Map((G.rows || []).map(r => [r.li, r.p])); G.rows = [...host.querySelectorAll(row)].map(r => ({ li: r, x: r.offsetLeft, y: r.offsetTop, w: r.offsetWidth, h: r.offsetHeight, p: old.get(r) ?? 0 }));
      el.style.setProperty('--t', getComputedStyle(li).getPropertyValue('--c') || '#fff');
      if (jump || CALM) Object.assign(G, { x: G.tx, y: G.ty, vx: 0, vy: 0 });
      go();
    },
    fit() { const li = lit; lit = null; G.w = 0; me.aim(li, true); },
    press(e) { const b = el.getBoundingClientRect(); el.style.setProperty('--x', e.clientX - b.left + 'px'); el.style.setProperty('--y', e.clientY - b.top + 'px'); el.classList.add('press'); G.press = 1; go(); },
    up() { if (!G.press) return; G.press = 0; el.classList.remove('press'); go(); } };
  for (const l of LENS) if (!l.el.isConnected) LENS.delete(l);
  LENS.add(me); return me;
}
let cl = null, tl = null; // the lenses on the clinics and tracker pages
// Phones: the bar is one line under the discs, shrinks to a small pill once you scroll, and opens again when tapped.
const PH = matchMedia('(pointer:coarse) and (max-width:820px)'); root.classList.toggle('touch', PH.matches); PH.addEventListener('change', () => { root.classList.toggle('touch', PH.matches); glassUp(); });
let wide = false, wideY = 0;
const stuck = () => { const w = $('cwrap'); return !!w && w.parentNode.getBoundingClientRect().top < parseFloat(getComputedStyle(w).top) - 14; };
function shape() {
  const w = $('cwrap'); if (!w || !PH.matches) return;
  const st = stuck(), busy = open?.m.id === 'm-cat' || document.activeElement === $('c-q'); if (!st && !busy) wide = false;
  const mode = !st ? 'flat' : wide || busy ? 'full' : 'pill'; if (w.dataset.mode !== mode) w.dataset.mode = mode;
  const m = $('mini'), q = $('c-q').value.trim(), T = [WEEK[day].day, q ? `“${q}”` : cat ? CATS[cat][0] : 'All specialties'];
  if (m.dataset.t !== T.join()) { m.dataset.t = T.join(); m.querySelector('b').textContent = T[0]; m.querySelector('span').textContent = T[1]; m.style.setProperty('--t', cat ? CATS[cat][1] : '#ffffff'); }
  m.tabIndex = mode === 'pill' ? 0 : -1;
  const W = w.clientWidth, size = mode === 'pill' ? [Math.min(W, m.offsetWidth), 48] : [W, mode === 'full' ? 118 : 64];
  w.style.setProperty('--w', size[0] + 'px'); w.style.setProperty('--b', size[1] + 'px');
}
document.addEventListener('click', e => { if (e.target.closest('#mini')) { wide = true; wideY = scrollY; shape(); } });
document.addEventListener('pointerdown', e => { if (wide && !e.target.closest('#cwrap')) { wide = false; $('c-q')?.blur(); shape(); } });
// After choosing from the pill, start at the top of the new list.
const toTop = () => { const w = $('cwrap'); if (!PH.matches || !w || !stuck()) return; wide = false; $('c-q').blur(); scrollTo({ top: scrollY + w.parentNode.getBoundingClientRect().top - parseFloat(getComputedStyle(w).top) + 16, behavior: 'instant' }); shape(); };
// Names dissolve as they pass the floating bar instead of running into the menu.
function edge() {
  // Everywhere else they dissolve just under the menu.
  const line = innerWidth < 821 ? 62 : 74, side = view.querySelector('.cl aside'); if (side) side.style.opacity = PH.matches ? Math.min(1, Math.max(0, (side.getBoundingClientRect().bottom - 80) / 70)) : '';
  for (const t of view.querySelectorAll('.lecs,.sd h1,.sd h3,.sd .tx,.sd .bl,.sd .facts,.sd .plain')) { const cut = line - t.getBoundingClientRect().top - (t.tagName === 'H1' ? 24 : 0); t.style.setProperty('--cut', cut + 'px'); t.classList.toggle('under', cut > -30); }
  for (const l of LENS) if (l !== cl && l.lit && view.contains(l.host)) l.el.style.opacity = Math.min(1, Math.max(0, (l.host.getBoundingClientRect().top + l.G.y + l.G.h / 2 - line - 14) / 30));
  const bar = $('cbar'), t = $('tracks'); if (!bar) return; if (wide && Math.abs(scrollY - wideY) > 60 && document.activeElement !== $('c-q') && !open) wide = false; shape();
  const b = bar.getBoundingClientRect(), cut = b.top - t.getBoundingClientRect().top; t.style.setProperty('--cut', cut + 'px'); t.classList.toggle('under', cut > -30);
  if (cl?.lit) cl.el.style.opacity = Math.min(1, Math.max(0, (cl.host.getBoundingClientRect().top + cl.G.y + cl.G.h / 2 - b.bottom) / 26));
}
// Glass for things that stay put: buttons and the floating bar.
const polish = () => { for (const el of document.querySelectorAll('.go,.x')) if (el.offsetWidth) bend(el, el.offsetHeight / 2, 20, 46, 'blur(1.5px)', 'saturate(1.5) brightness(1.2)'); };
const glassUp = () => { polish(); if (now?.page === 'clinics') { shape(); if (PH.matches) $('cbar').style.backdropFilter = ''; else bend($('cbar'), 32, 20, 60, 'blur(5px)', 'saturate(1.5) brightness(.82)'); even([...view.querySelectorAll('.trk')]); } for (const b of document.querySelectorAll('.bl')) even([...b.children], b); if (view.querySelector('.lecs')) even([...view.querySelectorAll('.lec')], view.querySelector('.lecs')); for (const l of LENS) l.fit(); edge(); };
addEventListener('resize', () => { clearTimeout(glassUp.t); glassUp.t = setTimeout(() => { lenses.innerHTML = ''; glassUp(); }, 180); }); document.fonts?.ready.then(glassUp);
addEventListener('scroll', () => { edge(); for (const hd of view.querySelectorAll('.hd,.ph>div')) hd.style.opacity = Math.min(1, Math.max(0, (hd.getBoundingClientRect().top - 24) / 40)); }, { passive: true });
function setDay(i, first) {
  const cells = [...view.querySelectorAll('.cell')], w = WEEK[i]; if (!first && i !== day) SCENE.load(i); else SCENE.disc.big = i;
  day = i; cells[i] = view.querySelector('.dock'); SCENE.spots = cells;
  $('c-day').textContent = w.day; $('c-num').textContent = `${w.am.length} in the morning, ${w.pm.length} in the afternoon${i === new Date().getDay() ? '. That is today.' : ''}`;
  if (!TRACKS[i].some(t => t.key === onKey)) onKey = '';
  tracks(true);
}
view.addEventListener('input', e => { if (e.target.id === 'c-q') tracks(); });
view.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'c-q') { e.target.blur(); toTop(); } });
view.addEventListener('focusout', e => { if (e.target.id === 'c-q') setTimeout(shape, 60); });
view.addEventListener('click', e => { const o = e.target.closest('#m-cat button'); if (!o) return; cat = o.dataset.c; const b = $('c-cat'); b.firstChild.textContent = o.querySelector('b').textContent; b.classList.toggle('set', !!cat); b.style.setProperty('--t', cat ? CATS[cat][1] : '#fff'); shutMenu(!PH.matches); tracks(); toTop(); });
const over = e => { const li = e.target.closest?.('.trk'); if (!li || li === cl.lit) return; play(+li.dataset.d === day ? li.dataset.k : ''); cl.aim(li); };
const lec = e => { const li = e.target.closest?.('.lec,.it'); if (li) for (const l of LENS) if (l.host.contains(li)) l.aim(li); };
view.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') over(e); }); document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') lec(e); }); document.addEventListener('focusin', lec);
// Buttons behave like gel: they swell under the mouse, follow a held finger a little way, stretch, and swing back.
// Motion numbers from Glass HQ's liquid-glass, by way of bilalgursen/liquid-glass (both MIT).
const GEL = new Map(); let gelRaf = 0, gelT = 0, held = null;
const gel = el => { let g = GEL.get(el); if (!g) { const m = () => ({ x: 0, v: 0, to: 0 }); GEL.set(el, g = { x: m(), y: m(), w: m(), h: m() }); } if (!gelRaf) { gelT = 0; gelRaf = requestAnimationFrame(gelStep); } return g; };
const band = (d, lim) => Math.sign(d) * lim * (1 - 1 / (Math.abs(d) * .55 / lim + 1));
function gelStep(t) {
  gelRaf = 0; const dt = Math.min(40, gelT ? t - gelT : 16) / 4000; gelT = t;
  for (const [el, g] of GEL) {
    const own = held?.el === el, pull = own ? [28, 1] : [12.6, .58]; let busy = own;
    for (let i = 0; i < 4; i++) for (const [m, [o, z]] of [[g.x, pull], [g.y, pull], [g.w, [17, .42]], [g.h, [12, .34]]]) { m.v += ((m.to - m.x) * o * o - 2 * z * o * m.v) * dt; m.x += m.v * dt; }
    for (const m of [g.x, g.y, g.w, g.h]) if (Math.abs(m.to - m.x) > .02 || Math.abs(m.v) > .3) busy = true;
    const W = el.offsetWidth || 1, H = el.offsetHeight || 1, a = 1 + Math.min(.12, .5 * Math.abs(g.x.x) / W + 7e-5 * Math.abs(g.x.v)), b = 1 + Math.min(.12, .5 * Math.abs(g.y.x) / H + 7e-5 * Math.abs(g.y.v));
    if (busy) { el.style.translate = `${g.x.x.toFixed(2)}px ${g.y.x.toFixed(2)}px`; el.style.scale = `${((1 + g.w.x / W) * a / Math.sqrt(b)).toFixed(4)} ${((1 + g.h.x / H) * b / Math.sqrt(a)).toFixed(4)}`; }
    else if (!g.w.to) el.style.translate = el.style.scale = '';
    g.rest = !busy; if (!el.isConnected || (!busy && !g.w.to)) GEL.delete(el); // still swollen under the mouse: keep it, but stop drawing
  }
  if ([...GEL.values()].some(g => !g.rest)) gelRaf = requestAnimationFrame(gelStep);
}
if (!CALM) {
  document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest?.('.go,.x'); if (b && !b.contains(e.relatedTarget)) { const g = gel(b); g.rest = 0; g.w.to = 9; g.h.to = 3.5; } });
  document.addEventListener('pointerout', e => { const b = e.target.closest?.('.go,.x'); if (b && !b.contains(e.relatedTarget)) { const g = gel(b); g.rest = 0; g.w.to = g.h.to = 0; } });
  document.addEventListener('pointerdown', e => { const b = e.target.closest?.('.go,.x'); if (b && !e.button) { held = { el: b, x: e.clientX, y: e.clientY, r: b.getBoundingClientRect() }; gel(b).rest = 0; } });
  addEventListener('pointermove', e => { if (!held) return; const g = gel(held.el), r = held.r, lim = Math.min(12, 4 + .04 * r.width); g.rest = 0; g.x.to = band((e.clientX - held.x) * .5, lim); g.y.to = band((e.clientY - held.y) * .7, lim); });
  for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { if (!held) return; const g = gel(held.el); held = null; g.rest = 0; g.x.to = g.y.to = 0; });
  document.addEventListener('dragstart', e => { if (e.target.closest?.('.go,.x')) e.preventDefault(); });
}
// Pressing lights the glass from under the finger.
document.addEventListener('pointerdown', e => {
  const b = e.target.closest?.('.go,.x'); if (b) { const q = b.getBoundingClientRect(); b.style.setProperty('--x', e.clientX - q.left + 'px'); b.style.setProperty('--y', e.clientY - q.top + 'px'); }
  for (const l of LENS) { const li = e.target.closest?.(l.row); if (li && l.host.contains(li)) { l === cl ? over(e) : l.aim(li); l.press(e); } }
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { for (const l of LENS) l.up(); });
view.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.trk')) e.target.click(); });
 view.addEventListener('focusin', over);
view.addEventListener('click', e => { const li = e.target.closest('.trk'); if (!li) return; onKey = li.dataset.k; if (+li.dataset.d !== day) location.hash = '#go-clinics-' + WEEK[li.dataset.d].day.toLowerCase(); else play(onKey); });

// Where a home section sits when you land on it: centred, or bottom-aligned on phones.
const rest = el => innerWidth < 821 ? el.offsetTop + el.offsetHeight - innerHeight : el.offsetTop + (el.offsetHeight - innerHeight) / 2;
let now = null; // the page on screen, or null for home
function draw(v) {
  const same = now && v && now.page === v.page;
  view.hidden = !v; home.hidden = !!v; now = v;
  if (same && v.page === 'clinics') { setDay(dayOf(v.sub)); toTop(); cur = -1; mark(); return; }
  if (v) {
    view.innerHTML = VIEWS[v.page](v.sub); view.classList.toggle('soft', !!same); mark(); // sets the accent before the glass takes its colour from it
    const cells = [...view.querySelectorAll('.cell')], dock = view.querySelector('.dock');
    SCENE.dock = dock; const sys = v.page === 'tracker' && SYSTEMS.find(s => s.id === v.sub); SCENE.tone = sys && SCENE.hex ? SCENE.hex(sys.color) : null;
    if (v.page === 'tracker' && v.sub) { const i = SYSTEMS.findIndex(s => s.id === v.sub); if (i >= 0) cells[i] = dock; }
    SCENE.spots = cells;
    if (v.page === 'tracker' && sys) { tl = makeLens(view.querySelector('.lecw'), '.lec', edge); tl.aim(view.querySelector('.lec:not(:has(:checked))') || view.querySelector('.lec')); glassUp(); }
    if (v.page === 'logbook') tl = makeLens(view.querySelector('.lecw'), '.lec', edge), tl.aim(view.querySelector('.lec'));
    if (view.querySelector('.bw')) { bubbles(view); glassUp(); }
    if (v.page === 'clinics') { onKey = ''; cat = ''; cl = makeLens(view.querySelector('.gl'), '.trk', edge); setDay(dayOf(v.sub), true); glassUp(); }
    const tab = innerWidth < 821 && view.querySelector('.sd aside [aria-current]'); if (tab) tab.parentNode.scrollLeft = tab.offsetLeft - tab.parentNode.offsetLeft - (innerWidth - tab.offsetWidth) / 2;
    progress();
    if (same && v.page === 'study') SCENE.spin(0);
    if (!same || innerWidth < 820) scrollTo({ top: 0, behavior: 'instant' });
  }
  if (!v) glassUp();
  cur = -1; mark();
}
function progress() {
  SYSTEMS.forEach((s, i) => { SCENE.grow[i] = count(s) / s.lectures.length; const el = view.querySelector(`.orb[data-i="${i}"] span`); if (el) el.textContent = `${count(s)}/${s.lectures.length}`; });
  const n = ALL.filter(l => st.done[l]).length; $('n-done').textContent = n; $('n-all').textContent = ALL.length;
  if ($('k-count')) $('k-count').textContent = LOGBOOK.procs.filter((_, i) => st.done['proc-' + i]).length;
  if ($('v-done')) $('v-done').textContent = n;
  if ($('p-count')) { const s = SYSTEMS.find(x => x.id === now?.sub); $('p-count').textContent = `${count(s)} of ${s.lectures.length} done, ${s.lectures.reduce((a, l) => a + l[2], 0)} questions`; }
}
view.addEventListener('change', e => { if (e.target.type !== 'checkbox') return;
  const id = e.target.id.slice(2); if (e.target.checked) { st.done[id] = 1; now.page === 'logbook' ? SCENE.spin(0) : SCENE.kick(SYSTEMS.findIndex(s => s.id === now.sub)); } else delete st.done[id]; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (x) {} progress(); });

// #open-something shows a mark in the reader, so the phone's back button closes it.
const dlg = $('reader'); let from = '', byUs = false;
function route(first) {
  if (SCENE.busy) return; // picked up again when the flood ends
  const h = location.hash, v = parse(h);
  if ((v?.page || '') !== (now?.page || '')) {
    if (dlg.open) shut();
    const swap = () => { const w = parse(location.hash); draw(w); if (!w) { const el = document.getElementById(location.hash.slice(1)); el?.classList.contains('ch') ? scrollTo({ top: rest(el), behavior: 'instant' }) : scrollTo({ top: 0, behavior: 'instant' }); fade(); } root.classList.remove('leaving'); root.classList.add('landing'); };
    const done = () => { root.classList.remove('landing'); view.querySelector('h1')?.focus({ preventScroll: true }); route(); };
    if (first === true) { SCENE.go(v && v.page, () => { draw(v); }, () => {}); return; }
    root.classList.add('leaving'); SCENE.go(v && v.page, swap, done); from = h; return;
  }
  if (v) { if (v.sub !== now.sub) draw(v); from = h; return; }
  const sec = chs.find(c => '#' + c.id === h); if (sec && sec.id !== 'top' && first !== true && !from.startsWith('#open-')) scrollTo({ top: rest(sec) });
  const id = h.startsWith('#open-') && h.slice(6), page = id && Object.hasOwn(PAGES, id) && PAGES[id];
  root.classList.toggle('reading', !!page); SCENE.paused = !!page; document.body.style.overflow = page ? 'hidden' : '';
  if (page) { $('page').innerHTML = `<div class="bar"><button class="x" id="close">Close</button></div>${page()}`; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; $('r-title').focus({ preventScroll: true }); $('close').onclick = close; bubbles($('page')); glassUp(); }
  else if (dlg.open) { shut(); document.querySelector(`a[href="${from}"]`)?.focus({ preventScroll: true }); }
  from = h;
}
const shut = () => { dlg.close(); root.classList.remove('reading'); SCENE.paused = false; document.body.style.overflow = ''; };
document.addEventListener('click', e => { if (e.target.closest?.('a[href^="#open-"]')) byUs = true; });
const close = () => { if (byUs) { byUs = false; history.back(); } else location.hash = '#marks'; };
dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
addEventListener('hashchange', route);

// Study opens on hover with a mouse, on tap otherwise.
const dd = document.querySelector('.dd'), ddb = dd.querySelector('button'), ddm = dd.querySelector('.menu'); let away;
dd.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(away); ddb.dataset.hov = 1; openMenu(ddb, ddm); });
dd.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; away = setTimeout(() => { delete ddb.dataset.hov; if (open?.m === ddm) shutMenu(); }, 220); });
// Home lists
const mk = makeLens($('mark-rows'), 'a', null, 10), sl = makeLens($('study-rows'), 'a', null, 12);
$('study-rows').addEventListener('pointerover', e => { const a = e.target.closest('a'); if (a) sl.aim(a); }); $('study-rows').addEventListener('focusin', e => sl.aim(e.target.closest('a')));
mk.aim($('mark-rows').querySelector('a')); sl.aim($('study-rows').querySelector('a'));
const nav = [...document.querySelectorAll('header nav>a,.dd>button')], chs = [...document.querySelectorAll('.ch')], NAVS = { marks: 0, clinics: 1, tracker: 2, study: 3, short: 3, logbook: 3 }; let cur = -1;
function mark() {
  let i = 0, id = now?.page, acc = id && (SYSTEMS.find(s => s.id === now.sub)?.color || SCENE.pages[id].a);
  if (!now) { i = Math.max(0, chs.filter(s => s.offsetTop < scrollY + innerHeight * .55).length - 1); if (i === cur) return; cur = i; id = chs[i].id; acc = SCENE.accents[i]; }
  root.style.setProperty('--acc', acc); nav.forEach((a, k) => k === NAVS[id] ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
// Text fades as it leaves the top, so it never fights with the object behind it.
const txt = [...document.querySelectorAll('.txt')];
function fade() { if (now) return; for (const t of txt) { const b = t.getBoundingClientRect().bottom / innerHeight; t.style.opacity = Math.min(1, Math.max(0, (b - .28) / .3)); } }
addEventListener('scroll', () => { mark(); fade(); }, { passive: true }); mark(); fade(); progress(); route(true);
})();
