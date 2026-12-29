'use strict';
const RECIPES = window.RECIPES || [];
const app = document.getElementById('app');
const EMPTY = { q: '', cuisine: 'All', style: 'All', dish: 'All', meal: 'All', time: 'Any' };
const TIMES = { 'Any': Infinity, 'Up to 20 min': 20, 'Up to 45 min': 45 };
const GROUPS = { Cuisine: 'cuisine', Style: 'style', 'Dish type': 'dish', Meal: 'meal' };
const MEALS = ['Breakfast', 'Main course', 'Dessert'];
const state = { ...EMPTY, by: 'Cuisine', open: false };

// Builds an element. Text always goes in as text, never as HTML.
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  el.append(...kids.flat().filter((k) => k != null && k !== false));
  return el;
}

function svg(tag, attrs, ...kids) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.append(...kids);
  return el;
}

// The recipe's own drawing, or a plain plate in its colours if it has none yet.
function picture(r) {
  if (typeof DRAWINGS === 'undefined' || !Object.hasOwn(DRAWINGS, r.id)) return plate(r.colours);
  const el = svg('svg', { viewBox: '0 0 200 200', 'aria-hidden': 'true' });
  el.innerHTML = DRAWINGS[r.id];
  return el;
}

function plate([, food, top, herb]) {
  const c = (cx, cy, r, fill) => svg('circle', { cx, cy, r, fill });
  return svg('svg', { viewBox: '0 0 200 200', 'aria-hidden': 'true' },
    svg('ellipse', { cx: 106, cy: 110, rx: 88, ry: 86, fill: '#2b1431', opacity: 0.16 }),
    c(100, 100, 88, '#fff'), c(100, 100, 68, '#f0e9f2'), c(100, 100, 60, food),
    c(78, 82, 17, top), c(118, 76, 14, herb), c(126, 112, 18, top), c(88, 122, 15, herb), c(104, 98, 11, top));
}

const total = (r) => r.prep + (r.rest || 0) + r.cook;
const time = (n) => n < 90 ? n + ' min' : Math.floor(n / 60) + ' h' + (n % 60 ? ' ' + n % 60 + ' min' : '');
const uniq = (key, list = RECIPES) => [...new Set(list.map((r) => r[key]))];
const values = (key, list) => key === 'meal' ? MEALS.filter((m) => list.some((r) => r.meal === m)) : uniq(key, list);

function matches(r) {
  const q = state.q.trim().toLowerCase();
  return ['cuisine', 'style', 'dish', 'meal'].every((k) => state[k] === 'All' || r[k] === state[k])
    && total(r) <= TIMES[state.time]
    && (!q || [r.name, r.style, r.dish, ...r.ingredients].join(' ').toLowerCase().includes(q));
}

// Scales the amount at the start of an ingredient line, such as "1/3 carrot" or "200 g flour".
function scale(line, k) {
  const m = line.match(/^(\d+(?:\.\d+)?)(?:\/(\d+))?(\s.*)$/);
  if (!m) return line;
  const v = m[1] / (m[2] || 1) * k, w = Math.floor(v + 0.02), rest = v - w;
  const fr = [[0, ''], [1 / 4, '1/4'], [1 / 3, '1/3'], [1 / 2, '1/2'], [2 / 3, '2/3'], [3 / 4, '3/4']].find(([n]) => Math.abs(rest - n) < 0.021);
  const text = v < 10 && fr && (w || fr[1]) ? [w || '', fr[1]].filter(Boolean).join(' ') : String(Math.round(v * 100) / 100);
  return text + m[3];
}

function youtubeId(url) {
  try {
    const u = new URL(url), host = u.hostname.replace(/^(www|m)\./, '');
    let id = '';
    if (host === 'youtu.be') id = u.pathname.slice(1);
    else if (host === 'youtube.com') id = u.searchParams.get('v') || (u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/) || [])[1] || '';
    return /^[\w-]{11}$/.test(id) ? id : '';
  } catch { return ''; }
}

function videoBlock(r) {
  if (!r.video) return null;
  const id = youtubeId(r.video);
  let player;
  if (id) {
    player = h('button', { class: 'video', type: 'button', onclick: () => {
      const frame = h('iframe', { class: 'video', title: 'Video demo: ' + r.name, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin', src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0` });
      player.replaceWith(frame);
      frame.focus();
    } }, svg('svg', { viewBox: '0 0 72 72', width: 72, height: 72, 'aria-hidden': 'true' }, svg('circle', { cx: 36, cy: 36, r: 36, fill: '#ffd23f' }), svg('path', { d: 'M29 22 L52 36 L29 50 Z', fill: '#2b1431' })), 'Play video demo');
  } else if (/^videos\/[\w./-]+\.(mp4|webm)$/i.test(r.video)) {
    player = h('video', { class: 'video', controls: true, playsinline: true, preload: 'metadata', src: r.video });
  }
  const web = /^https:\/\//i.test(r.video) && h('p', { class: 'small' }, id ? 'Not playing? ' : '', h('a', { href: r.video, target: '_blank', rel: 'noopener' }, id ? 'Watch it on YouTube' : 'Watch the video demo'));
  if (!player && !web) return null;
  return h('section', { class: 'vid' }, h('h2', {}, 'Video demo'), player, web);
}

function chips(key, options, change) {
  return h('div', { class: 'chips' }, options.map((o) => h('button', { type: 'button', 'data-k': key + ':' + o, 'aria-pressed': String(state[key] === o), onclick: () => { state[key] = o; if (change) change(); update(key + ':' + o); } }, o)));
}

let parts;
function browse() {
  document.title = 'My cookbook';
  parts = { filters: h('div', { class: 'filters', id: 'filters' }), results: h('div', { class: 'wrap' }) };
  parts.toggle = h('button', { type: 'button', 'aria-controls': 'filters', onclick: () => { state.open = !state.open; update(); } });
  const search = h('input', { type: 'search', id: 'q', placeholder: 'Try tofu', oninput: (e) => { state.q = e.target.value; update(); } });
  search.value = state.q;
  parts.search = search;
  app.replaceChildren(h('section', { class: 'find' }, h('div', { class: 'wrap' }, h('div', { class: 'bar' }, h('label', { for: 'q' }, 'Search by dish, style or ingredient', search), parts.toggle), parts.filters)), parts.results);
  update();
}

function update(focus) {
  const on = ['cuisine', 'style', 'dish', 'meal'].filter((k) => state[k] !== 'All').length + (state.time !== 'Any');
  parts.toggle.textContent = (state.open ? 'Hide filters' : 'Filters') + (on ? ` (${on} on)` : '');
  parts.toggle.setAttribute('aria-expanded', String(state.open));
  parts.filters.hidden = !state.open;
  const inCuisine = RECIPES.filter((r) => state.cuisine === 'All' || r.cuisine === state.cuisine);
  const row = (label, el) => h('div', { class: 'row', role: 'group', 'aria-label': label }, h('span', {}, label), el);
  parts.filters.replaceChildren(
    row('Cuisine', chips('cuisine', ['All', ...uniq('cuisine')], () => { state.style = 'All'; })),
    row('Style', chips('style', ['All', ...uniq('style', inCuisine)])),
    row('Dish type', chips('dish', ['All', ...uniq('dish')])),
    row('Meal', chips('meal', ['All', ...values('meal', RECIPES)])),
    row('Total time', chips('time', Object.keys(TIMES))));

  const found = RECIPES.filter(matches), key = GROUPS[state.by];
  const clear = () => { Object.assign(state, EMPTY); parts.search.value = ''; update(); parts.search.focus(); };
  parts.results.replaceChildren(
    h('div', { class: 'status' }, h('span', { role: 'status' }, found.length + (found.length === 1 ? ' recipe' : ' recipes')), h('div', { class: 'row', role: 'group', 'aria-label': 'Group by' }, h('span', {}, 'Group by'), chips('by', Object.keys(GROUPS)))),
    ...(found.length ? values(key, found).map((name) => h('section', { class: 'group' }, h('h2', {}, name), h('ul', { class: 'grid' }, found.filter((r) => r[key] === name).map(card))))
      : [h('div', { class: 'empty' }, h('h2', {}, 'No recipes match'), h('button', { type: 'button', onclick: clear }, 'Clear search and filters'))]));
  if (focus) [...app.querySelectorAll('[data-k]')].find((b) => b.dataset.k === focus)?.focus();
}

function card(r) {
  return h('li', {}, h('a', { class: 'card', href: '#' + r.id },
    h('div', { class: 'cloth', style: 'background:' + r.colours[0] }, picture(r)),
    h('div', { class: 'info' }, h('h3', {}, r.name), h('p', {}, `${r.style}, ${r.dish.toLowerCase()}`), h('p', { class: 'time' }, `${time(total(r))} total, ${time(r.prep)} prep`))));
}

function recipe(r) {
  document.title = r.name + ' | My cookbook';
  let n = r.serves;
  const label = h('span', { role: 'status' }), texts = r.ingredients.map(() => h('span', {}));
  const draw = () => { label.textContent = (r.makes ? 'Makes ' : 'Serves ') + n; r.ingredients.forEach((t, i) => { texts[i].textContent = scale(t, n / r.serves); }); };
  const step = (d) => () => { n = Math.max(r.makes ? 2 : 1, n + d); draw(); };
  draw();
  const fact = (k, v) => h('div', {}, h('dt', {}, k), h('dd', {}, time(v)));
  app.replaceChildren(
    h('section', { class: 'hero', style: 'background:' + r.colours[0] }, h('div', { class: 'wrap' },
      h('div', { class: 'words' }, h('a', { class: 'back', href: '#' }, 'Back to all recipes'), h('h1', { tabindex: '-1' }, r.name), h('p', {}, `${r.style}, ${r.dish.toLowerCase()}, ${r.meal.toLowerCase()}`), h('dl', { class: 'facts' }, fact('Prep', r.prep), r.rest && fact('Chilling', r.rest), fact('Cooking', r.cook), fact('Total', total(r)))),
      picture(r))),
    h('div', { class: 'wrap body' },
      h('section', { class: 'ings' }, h('h2', {}, 'Ingredients'), h('div', { class: 'serves' }, h('button', { type: 'button', 'aria-label': r.makes ? 'Make fewer' : 'Fewer servings', onclick: step(r.makes ? -2 : -1) }, '−'), label, h('button', { type: 'button', 'aria-label': r.makes ? 'Make more' : 'More servings', onclick: step(r.makes ? 2 : 1) }, '+')), texts.map((t) => h('label', {}, h('input', { type: 'checkbox' }), t))),
      h('div', { class: 'wide' }, videoBlock(r), r.skills && h('section', {}, h('h2', {}, 'Skills used'), h('ul', { class: 'uses' }, r.skills.map((id) => h('li', {}, h('a', { href: '#skill-' + id }, skillById(id).name))))), h('section', {}, h('h2', {}, 'Method'), h('ol', { class: 'steps' }, r.steps.map((s) => h('li', {}, s))), r.note && h('p', { class: 'small' }, r.note), /^https:\/\//i.test(r.source) && h('p', { class: 'small' }, h('a', { href: r.source, target: '_blank', rel: 'noopener' }, 'See the original recipe'))))));
}

function route(e) {
  const name = location.hash.slice(1), r = RECIPES.find((x) => x.id === name);
  const skill = name.startsWith('skill-') && skillById(name.slice(6)), bake = name === 'baking' || skill;
  if (r) recipe(r); else if (bake) baking(skill && skill.id); else browse();
  for (const [id, on] of [['nav-all', !r && !bake], ['nav-baking', bake]]) document.getElementById(id).toggleAttribute('aria-current', !!on);
  if (e) { window.scrollTo(0, 0); if (r || bake) app.querySelector('h1').focus({ preventScroll: true }); }
  if (skill) app.querySelector('.skills').scrollIntoView();
}
window.addEventListener('hashchange', route);
route();

// Browsers can keep an old copy of this page for a while. When the page opens, or someone comes back
// to its tab, compare it with the site and reload once if a newer version has been published.
const VERSION = document.currentScript.src.split('?v=')[1];
async function checkForUpdate() {
  if (document.hidden || document.querySelector('iframe')) return; // don't interrupt a video
  try {
    const page = await (await fetch(location.pathname, { cache: 'no-store' })).text();
    const latest = (page.match(/app\.js\?v=(\d+)/) || [])[1];
    if (!latest || latest === VERSION || sessionStorage.getItem('reloaded-for') === latest) return;
    sessionStorage.setItem('reloaded-for', latest);
    location.reload();
  } catch { /* offline or storage blocked: keep showing this copy */ }
}
checkForUpdate();
document.addEventListener('visibilitychange', checkForUpdate);
