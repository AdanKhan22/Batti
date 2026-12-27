import * as L from './lib.js';
import { label, lettering, match } from './art.js';
import { CITIES_UR, STRINGS, clock, dayName, length } from './strings.js';

const PORTAL = 'https://ccms.pitc.com.pk';
const main = document.getElementById('main');
const live = document.getElementById('live');

const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(`batti:${key}`)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(`batti:${key}`, JSON.stringify(value)); } catch { /* private mode or full: the page still works */ } },
};

let lang = store.get('lang', navigator.language?.startsWith('ur') ? 'ur' : 'en');
if (!STRINGS[lang]) lang = 'en';
let t = STRINGS[lang];
let turn = 0; // Goes up on every page change, so late replies for an old page are ignored.
let timer;
let lastQuery = '';

function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'class') el.className = v; else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false));
  return el;
}
const bdi = (s, dir) => h('bdi', { dir }, s);

async function ask(path) {
  const res = await fetch(PORTAL + path, { signal: AbortSignal.timeout(20_000), credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!res.ok && res.status !== 400) throw new Error('portal');
  return res;
}
const schedule = async (reference) => L.readSchedule(await (await ask(`/FeederDetails/schedule?reference=${reference}`)).json());
async function portalSearch(type, text) {
  const html = await (await ask(`/flsfeeder_index?search_type=${type}&search_value=${encodeURIComponent(text)}`)).text();
  // Only the results table is read, without its inline styles.
  const doc = new DOMParser().parseFromString((html.match(/<table[\s\S]*?<\/table>/g) ?? []).join('').replace(/\sstyle=("[^"]*"|'[^']*')/g, ''), 'text/html');
  return L.readPortalRows([...doc.querySelectorAll('table tbody tr')].map((r) => [...r.cells].map((c) => c.textContent)));
}

let listing;
const feeders = () => (listing ??= fetch('/feeders.json').then((r) => { if (!r.ok) throw new Error('list'); return r.json(); })
  .then((j) => L.indexFeeders(j.feeders)).catch((e) => { listing = undefined; throw e; }));

function remember(f) {
  const known = store.get('names', {});
  known[f.code] = [f.code, f.name, f.grid, f.office, f.company];
  store.set('names', Object.fromEntries(Object.entries(known).slice(-60)));
}
async function describe(code) {
  const own = (await feeders().catch(() => [])).find((f) => f.code === code);
  if (own) return own;
  const known = store.get('names', {})[code];
  if (known) return L.feederOf(known);
  const found = (await portalSearch('feeder_code', code).catch(() => [])).find((f) => f.code === code);
  if (found) remember(found);
  return found ?? null;
}

const place = (f) => [f.office, f.grid && f.grid !== f.office && `${t.near} ${f.grid}`].filter(Boolean).join(lang === 'ur' ? '، ' : ', ');
const region = (c) => (lang === 'ur' ? CITIES_UR : L.COMPANIES)[c];
const go = (url) => { history.pushState(null, '', url); show(); scrollTo(0, 0); };
const link = (url, props, ...kids) => h('a', { href: url, ...props, onclick(e) { if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); go(url); } }, ...kids);
const row = (f) => h('li', {}, link(`/?f=${f.code}`, {}, h('span', {}, h('b', {}, bdi(f.name || t.unknown(f.code))), place(f) && h('small', {}, bdi(place(f), t.dir))), h('span', { class: 'end' }, L.COMPANIES[f.company] ? [region(f.company), h('br'), bdi(f.company)] : bdi(f.code))));

// ---------- Home and search ----------

function home() {
  const mine = ++turn;
  document.title = `Batti: ${t.title}`;
  const out = h('div', { class: 'wide' });
  const input = h('input', { id: 'q', name: 'q', type: 'search', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search', placeholder: t.hint, dir: lastQuery ? 'auto' : t.dir, 'aria-describedby': 'q-error' });
  input.value = lastQuery;
  const error = h('p', { class: 'error', id: 'q-error', role: 'alert' });
  const button = h('button', {}, t.go);
  let wait;

  async function results(text) {
    error.textContent = '';
    const read = L.readInput(text);
    if (read.kind !== 'area' || read.value.length < 2) { out.replaceChildren(...(read.kind === 'bill' ? [h('p', { class: 'soft block' }, t.billNote)] : read.value ? [] : [...saved(), h('div', { class: 'tray art' }, label())])); return; }
    let index;
    try { index = await feeders(); } catch { error.textContent = t.listFail; return; }
    if (mine !== turn || input.value !== text) return;
    const all = L.search(index, read.value, 31);
    const hits = all.slice(0, 30);
    const found = all.length > 30 ? t.many : t.results(hits.length);
    const more = h('div', { class: 'block' }, h('button', { type: 'button', class: 'quiet', onclick: (e) => elsewhere(read.value, more, e.currentTarget) }, t.elsewhere), h('p', { class: 'soft' }, t.elsewhereHelp), h('p', { class: 'soft' }, t.karachi));
    out.replaceChildren(h('section', { class: 'block' }, h('h2', {}, hits.length ? found : t.none), h('p', { class: 'soft' }, hits.length ? t.pick : t.noneHelp), hits.length ? h('ul', { class: 'list' }, hits.map(row)) : null), more);
    live.textContent = hits.length ? found : t.none;
  }

  async function elsewhere(text, box, btn) {
    btn.disabled = true; btn.textContent = t.searching;
    const query = L.words(text).join(' ');
    const sets = await Promise.allSettled([portalSearch('feeder_name', query), portalSearch('grid', query)]);
    if (mine !== turn || !box.isConnected) return;
    if (sets.every((s) => s.status === 'rejected')) { btn.disabled = false; btn.textContent = t.elsewhere; box.querySelector('.error')?.remove(); btn.after(h('p', { class: 'error', role: 'alert' }, `${t.fail}. ${t.failHelp}`)); return; }
    const found = [...new Map(sets.flatMap((s) => s.value ?? []).map((f) => [f.code, f])).values()];
    found.forEach(remember);
    box.replaceChildren(h('h2', { tabindex: '-1' }, found.length ? t.results(found.length) : t.none), found.length ? h('ul', { class: 'list' }, found.map(row)) : h('p', {}, t.noneElse), h('p', { class: 'soft' }, t.karachi));
    box.firstChild.focus();
  }

  async function submit(e) {
    e.preventDefault();
    clearTimeout(wait);
    const read = L.readInput(input.value);
    error.textContent = '';
    if (!read.value) { input.focus(); return; }
    if (read.kind === 'area') { lastQuery = input.value; await results(input.value); return; }
    if (read.kind === 'badNumber') { error.textContent = t.badNumber; return; }
    button.disabled = true;
    try {
      let code = read.value;
      if (read.kind === 'bill') code = (await schedule(read.value)).code;
      else if (!(await describe(code))) throw new Error('no-records');
      if (!/^\d{6}$/.test(code)) throw new Error('no-records');
      if (mine === turn) { lastQuery = ''; go(`/?f=${code}`); }
    } catch (err) {
      if (mine === turn) error.textContent = err.message === 'no-records' ? (read.kind === 'bill' ? t.badBill : t.badCode) : `${t.fail}. ${t.failHelp}`;
    } finally { button.disabled = false; }
  }

  const saved = () => {
    const list = store.get('saved', []);
    return list.length ? [h('section', { class: 'block' }, h('h2', {}, t.saved), h('ul', { class: 'list' }, list.map((f) => row(L.feederOf(f)))))] : [];
  };

  main.replaceChildren(h('h1', {}, t.title), h('p', { class: 'soft' }, t.intro),
    h('form', { class: 'search', role: 'search', onsubmit: submit }, h('label', { for: 'q' }, t.label), h('div', {}, input, button), error), out);
  input.addEventListener('input', () => { clearTimeout(wait); const text = input.value; input.dir = text ? 'auto' : t.dir; lastQuery = L.readInput(text).kind === 'area' ? text : ''; wait = setTimeout(() => results(text), 160); });
  results(input.value);
}

// ---------- One area ----------

function headline(d) {
  if (d.hour === 24) return [t.dayOver];
  if (d.offThisHour) return [t.offNow, t.offNowSub(length(d.offThisHour, lang), clock(d.hour, lang))];
  if (d.plannedNow) return [t.planNow];
  return [d.coming.length ? t.next(clock(d.coming[0].from, lang)) : t.nothing];
}

function wall(d, opening) {
  const half = (from, title) => h('div', {}, h('p', { dir: t.dir }, title), h('ol', { class: 'windows' }, d.hours.slice(from, from + 12).map((w) => h('li', { class: [w.when, w.planned ? 'plan' : ''].join(' ').trim() },
    h('span', { class: 'hidden', lang, dir: t.dir }, t.winLabel(clock(w.h, lang), w.off, w.planned, w.when) + (w.when === 'now' ? ` (${t.now})` : '')),
    match(w.h, spill(w) ? 0 : w.off, w.when === 'past', w.when === 'now'), h('i', { class: 'strike', 'aria-hidden': 'true' }), h('span', { 'aria-hidden': 'true' }, String(w.h % 12 || 12))))));
  // A minute or two spilling over from the hour beside it is part of that cut, not a new one.
  const spill = (w) => w.off < 5 && [d.hours[w.h - 1], d.hours[w.h + 1]].some((x) => x?.off >= 5);
  const key = (art, text) => h('li', {}, art, text);
  return h('section', { class: `tray wall${opening ? ' opening' : ''}` }, h('h2', { class: 'hidden' }, t.wall),
    h('div', { class: 'halves' }, half(0, t.morning), half(12, t.evening)),
    h('ul', { class: 'key', 'aria-hidden': 'true' }, key(match(2, 0, true, false, true), t.lit), key(match(1, 60, true, false, true), t.dark), d.hour < 24 && key(match(2, 0, false, false, true), t.later), d.hour < 24 && key(match(2, 0, false, true, true), t.thisHour), key(h('i', { class: 'strike' }), t.planned)));
}

const spans = (title, list, empty, size) => h('section', {}, h('h2', {}, title), list.length
  ? h('ul', {}, list.map((c) => h('li', {}, h('span', {}, t.range(clock(c.from, lang), clock(c.to, lang))), h('span', {}, size(length(c.minutes, lang))))))
  : h('p', { class: 'soft' }, empty));

async function area(code) {
  const mine = ++turn;
  const head = h('div', { class: 'wide' });
  const body = h('div', { class: 'wide' }, h('div', { class: 'tray ghost', role: 'status' }, h('p', {}, t.loading)));
  main.replaceChildren(link('/', { class: 'back' }, t.back), head, body);
  let f = L.feederOf([code, '']);
  let shown;
  const name = () => f.name || t.unknown(code);

  const title = () => {
    document.title = `${name()} | Batti`;
    head.replaceChildren(h('h1', {}, bdi(name())), h('p', { class: 'where soft' }, bdi([place(f), L.COMPANIES[f.company] && f.company, `${t.code} ${code}`].filter(Boolean).join(' · '), t.dir)));
  };

  function paint(day, at, stale) {
    const opening = !shown;
    shown = [day, at, stale];
    const now = L.pakistanNow();
    const d = L.readDay(day, now);
    const [big, small] = headline(d);
    const past = d.hour === 24;
    const total = d.offSoFar ? (past ? t.offTotalPast : t.offTotal)(length(d.offSoFar, lang), d.cuts.length) : past ? t.offZeroPast : t.offZero;
    const when = L.pakistanNow(at);
    const isSaved = () => store.get('saved', []).some((s) => s[0] === code);
    const saveButton = h('button', { type: 'button', class: 'quiet', onclick() {
      const rest = store.get('saved', []).filter((s) => s[0] !== code);
      store.set('saved', isSaved() ? rest : [[code, f.name, f.grid, f.office, f.company], ...rest]);
      saveButton.textContent = isSaved() ? t.unsave : t.save;
    } }, isSaved() ? t.unsave : t.save);
    const message = t.shareText(name(), `${total} ${past ? '' : big}`.trim(), `${location.origin}/?f=${code}`);
    body.replaceChildren(
      stale ? h('p', { class: 'note' }, t.old(dayName(at, lang), clock(when.hour, lang, when.minute))) : '',
      h('div', { class: 'say' }, h('strong', {}, big), small && h('p', {}, small), h('p', {}, total)),
      wall(d, opening),
      h('div', { class: 'stamp' }, h('span', {}, t.updated(clock(when.hour, lang, when.minute))), h('button', { type: 'button', class: 'plain', onclick: (e) => { e.currentTarget.disabled = true; load(); } }, t.refresh)),
      past ? '' : h('p', { class: 'soft' }, t.lag),
      !past && d.trust !== 'ok' ? h('p', { class: 'note' }, t[d.trust]) : '',
      h('div', { class: 'pair' }, spans(past ? t.happenedPast : t.happened, d.cuts, past ? t.offZeroPast : t.noneHappened, (m) => t.mins(m)), past ? '' : spans(t.coming, d.coming, t.noneComing, t.planMins)),
      h('div', { class: 'acts' }, h('a', { class: 'button', href: `https://wa.me/?text=${encodeURIComponent(message)}`, target: '_blank', rel: 'noopener noreferrer' }, t.share), saveButton),
      h('p', { class: 'soft' }, h('a', { href: 'tel:118' }, t.complain)));
  }

  function problem(title, help) {
    shown = undefined;
    body.replaceChildren(h('div', { class: 'say', role: 'alert' }, h('strong', {}, title), h('p', {}, help)), h('div', { class: 'acts' }, h('button', { type: 'button', onclick: load }, t.retry)));
  }

  async function load() {
    clearTimeout(timer);
    try {
      const day = await schedule(code);
      if (mine !== turn) return;
      store.set(`day:${code}`, { day, at: Date.now() });
      paint(day, Date.now(), false);
    } catch (err) {
      if (mine !== turn) return;
      const old = store.get(`day:${code}`, null);
      if (err.message === 'no-records') problem(t.empty, t.emptyHelp);
      else if (old) paint(old.day, old.at, true);
      else problem(t.fail, t.failHelp);
    }
    timer = setTimeout(function again() { if (mine !== turn) return; if (document.hidden) timer = setTimeout(again, 60_000); else load(); }, 5 * 60_000);
  }

  title();
  await Promise.all([describe(code).then((found) => { if (found && mine === turn) { f = found; title(); } }), load()]);
  // The share text and save button use the name, so redraw once it is known.
  if (mine === turn && f.name && shown) paint(...shown);
}

// ---------- Start ----------

function show() {
  clearTimeout(timer);
  t = STRINGS[lang];
  document.documentElement.lang = document.body.lang = lang;
  document.documentElement.dir = t.dir;
  const other = document.getElementById('lang');
  other.textContent = t.other; other.lang = lang === 'en' ? 'ur' : 'en';
  document.getElementById('foot').replaceChildren(h('p', {}, t.foot));
  const code = new URLSearchParams(location.search).get('f');
  if (/^\d{6}$/.test(code ?? '')) area(code); else home();
}
document.querySelector('.brand').prepend(lettering('mark'));
document.getElementById('lang').addEventListener('click', () => { lang = lang === 'en' ? 'ur' : 'en'; store.set('lang', lang); show(); });
document.querySelector('.brand').addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); lastQuery = ''; go('/'); });
addEventListener('popstate', show);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
show();
