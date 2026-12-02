// VerseTip: find Bible references on a page and show the verse on hover.  One <script> tag; see README.md.

import { scan, parse, format } from './parse.js';
import { BY_ID } from './books.js';

const VERSION = __VERSION__;
const SCRIPT = document.currentScript;

const DEFAULTS = {
  version: 'kjv',
  original: 'toggle',      // 'toggle' (tabs), 'show' (every text at once), 'off' (KJV only)
  texts: 'original,lxx,vulgate',  // tabs after KJV: original (Greek/Hebrew), lxx (OT only), vulgate
  greek: 'tr',             // 'tr' Scrivener 1894 | 'byz' Robinson-Pierpont 2018
  hebrew: 'points',        // 'points' vowels only | 'full' with cantillation | 'consonants'
  link: 'stepbible',       // 'stepbible' | 'biblegateway' | 'none' | a URL template with {ref} {book} {chapter} {verse} {osis}
  target: '_blank',
  root: 'body',
  ignore: '',              // extra CSS selector whose contents are never tagged
  old: '',                 // CSS selector of old printings, read with 'Mat. 18, 17' = 18:17 (or true for the whole page)
  observe: false,          // tag content added to the page later
  theme: 'auto',           // 'auto' | 'light' | 'dark'
  maxVerses: 10,
  fonts: true,             // load Noto Serif Hebrew/Greek from Google Fonts when the original is first shown
  dataUrl: null,           // default: ../data/ next to this script (jsDelivr or self-hosted)
  auto: true,              // tag the page on load
  credit: true,            // 'VerseTip by HolyCulture' line on the card
};

const SKIP = 'a, script, style, textarea, input, select, option, button, code, pre, kbd, samp, noscript, svg, math, ' +
  'iframe, [contenteditable=""], [contenteditable="true"], .versetip-ignore, [data-versetip-ignore], .versetip';

const LINKS = {
  stepbible: 'https://www.stepbible.org/?q=version=KJV|reference={osis}',
  biblegateway: 'https://www.biblegateway.com/passage/?search={ref}&version=KJV',
};

const LABELS = {
  kjv: 'King James Version', tr: 'Greek: Textus Receptus (Scrivener 1894)', byz: 'Greek: Byzantine (Robinson-Pierpont)',
  wlc: 'Hebrew: Westminster Leningrad Codex', lxx: 'Septuagint (Brenton)', vul: 'Vulgate (Clementine)',
};
const NUMBERING = { wlc: 'Hebrew', lxx: 'Septuagint', vul: 'Vulgate' };
const LANG = { kjv: 'en', tr: 'grc', byz: 'grc', lxx: 'grc', wlc: 'he', vul: 'la' };

function readConfig() {
  const cfg = { ...DEFAULTS, ...(window.VerseTipConfig || {}) };
  const ds = SCRIPT ? SCRIPT.dataset : {};
  for (const k of Object.keys(DEFAULTS)) {
    if (ds[k] == null) continue;
    const v = ds[k];
    cfg[k] = typeof DEFAULTS[k] === 'boolean' ? v !== 'false' : typeof DEFAULTS[k] === 'number' ? +v : v;
  }
  if (!cfg.dataUrl) cfg.dataUrl = SCRIPT && SCRIPT.src ? new URL('../data/', SCRIPT.src).href : 'data/';
  if (!cfg.dataUrl.endsWith('/')) cfg.dataUrl += '/';
  return cfg;
}

let cfg = readConfig();

// --- data -----------------------------------------------------------------------------------------------------
const cache = new Map();

function chapter(version, book, ch) {
  const key = `${version}/${book}/${ch}`;
  if (!cache.has(key)) {
    cache.set(key, fetch(`${cfg.dataUrl}${key}.json`).then((r) => (r.ok ? r.json() : [])).catch(() => {
      cache.delete(key);
      return [];
    }));
  }
  return cache.get(key);
}

/** [{ chapter, verse, text, label }] for a passage, at most `max` verses (plus `more` = true when cut). */
async function verses(version, p, max) {
  const out = [];
  let more = false;
  for (let ch = p.chapter; ch <= p.endChapter; ch++) {
    const vs = await chapter(version, p.book, ch);
    const from = ch === p.chapter && p.verse != null ? p.verse : 1;
    const to = ch === p.endChapter && p.endVerse != null ? p.endVerse : vs.length;
    for (let v = from; v <= to; v++) {
      if (out.length >= max) {
        more = true;
        break;
      }
      const e = vs[v - 1];
      if (e == null) continue;
      const [text, label] = Array.isArray(e) ? e : [e, null];
      if (out.length && out.at(-1).text === text) continue;     // one Hebrew verse spanning two KJV verses
      out.push({ chapter: ch, verse: v, text, label });
    }
    if (more) break;
  }
  return { list: out, more };
}

function hebrew(s) {
  if (cfg.hebrew === 'full') return s;
  s = s.replace(/[֑-ֽ֯]/g, '');                 // cantillation and meteg
  return cfg.hebrew === 'consonants' ? s.replace(/[ְ-ׇּׁׂ]/g, '') : s;
}

// --- tagging --------------------------------------------------------------------------------------------------
function href(p) {
  const t = LINKS[cfg.link] ?? cfg.link;
  if (!t || t === 'none') return null;
  const ref = format(p);
  return t.replace(/\{ref\}/g, encodeURIComponent(ref)).replace(/\{osis\}/g, encodeURIComponent(osis(p)))
    .replace(/\{book\}/g, encodeURIComponent(BY_ID.get(p.book).name)).replace(/\{chapter\}/g, p.chapter)
    .replace(/\{verse\}/g, p.verse ?? 1);
}

function osis(p) {
  const s = p.verse == null ? `${p.book}.${p.chapter}` : `${p.book}.${p.chapter}.${p.verse}`;
  if (p.verse == null) return p.endChapter === p.chapter ? s : `${s}-${p.book}.${p.endChapter}`;
  return p.endChapter === p.chapter && p.endVerse === p.verse ? s : `${s}-${p.book}.${p.endChapter}.${p.endVerse}`;
}

function makeRef(text, p) {
  const url = href(p);
  const el = document.createElement(url ? 'a' : 'span');
  el.className = 'versetip';
  el.textContent = text;
  el.dataset.osis = osis(p);
  if (url) {
    el.href = url;
    if (cfg.target) {
      el.target = cfg.target;
      el.rel = 'noopener';
    }
  } else el.tabIndex = 0;
  refs.set(el, p);
  return el;
}

const refs = new WeakMap();

function skipped(node) {
  const el = node.parentElement;
  return !el || el.closest(SKIP) || (cfg.ignore && el.closest(cfg.ignore));
}

// Text set as the old printers set it: under [data-versetip-old] or the `old` selector, or anywhere if `old` is true.
function oldText(t) {
  if (cfg.old === true || cfg.old === 'true') return true;
  const el = t.parentElement;
  return !!el && !!el.closest(cfg.old ? `[data-versetip-old], ${cfg.old}` : '[data-versetip-old]');
}

/** Tag every reference under `root` (default: the configured root).  Safe to call again on new content. */
function tag(root) {
  root = root || document.querySelector(cfg.root) || document.body;
  if (!root) return 0;
  let n = 0;
  // Explicit tags: <span data-versetip="John 3:16">the verse</span>.
  for (const el of root.querySelectorAll('[data-versetip]')) {
    const p = parse(el.dataset.versetip);
    if (p && !refs.has(el)) {
      refs.set(el, p);
      el.classList.add('versetip');
      if (!el.matches('a, button, [tabindex]')) el.tabIndex = 0;
      n++;
    }
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (t) => (/\d/.test(t.data) && !skipped(t) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const t of nodes) {
    const found = scan(t.data, { old: oldText(t) });
    if (!found.length) continue;
    const frag = document.createDocumentFragment();
    let at = 0;
    for (const m of found) {
      if (m.index > at) frag.append(t.data.slice(at, m.index));
      frag.append(makeRef(m.text, m.passage));
      at = m.index + m.length;
      n++;
    }
    if (at < t.data.length) frag.append(t.data.slice(at));
    t.replaceWith(frag);
  }
  return n;
}

// --- tooltip --------------------------------------------------------------------------------------------------
const CSS = `
:host { all: initial; }
.vt { --bg: #fffdf8; --fg: #2b2620; --muted: #7a6f62; --line: #e6ddcf; --accent: #8a4b1f; --tab: #f3ece0;
  position: fixed; z-index: 2147483647; box-sizing: border-box; width: min(420px, calc(100vw - 16px));
  background: var(--bg); color: var(--fg); border: 1px solid var(--line); border-radius: 10px;
  box-shadow: 0 10px 30px rgba(40, 30, 20, .18), 0 2px 6px rgba(40, 30, 20, .08);
  font: 15px/1.55 Georgia, 'Times New Roman', serif; opacity: 0; transform: translateY(4px);
  transition: opacity .12s ease, transform .12s ease; pointer-events: auto; }
.vt.on { opacity: 1; transform: none; }
.vt.dark { --bg: #23201c; --fg: #ece5d8; --muted: #a59a8a; --line: #3d3730; --accent: #e0a46e; --tab: #2f2a25; }
@media (prefers-color-scheme: dark) { .vt.auto { --bg: #23201c; --fg: #ece5d8; --muted: #a59a8a; --line: #3d3730;
  --accent: #e0a46e; --tab: #2f2a25; } }
header { display: flex; align-items: center; gap: 8px; padding: 10px 14px 8px; border-bottom: 1px solid var(--line);
  font: 600 13px/1.3 system-ui, -apple-system, 'Segoe UI', sans-serif; }
header b { flex: 1; font-size: 14px; }
.tabs { display: flex; gap: 2px; background: var(--tab); border-radius: 6px; padding: 2px; }
.tabs button { all: unset; cursor: pointer; padding: 3px 8px; border-radius: 4px; color: var(--muted);
  font: 500 12px/1.3 system-ui, -apple-system, 'Segoe UI', sans-serif; }
.tabs button[aria-selected="true"] { background: var(--bg); color: var(--fg); box-shadow: 0 1px 2px rgba(0,0,0,.12); }
.tabs button:focus-visible { outline: 2px solid var(--accent); }
.body { max-height: min(50vh, 320px); overflow-y: auto; padding: 10px 14px 12px; }
.sec + .sec { margin-top: 10px; padding-top: 10px; border-top: 1px dashed var(--line); }
.sec h4 { margin: 0 0 4px; font: 600 11px/1.3 system-ui, sans-serif; letter-spacing: .05em; text-transform: uppercase;
  color: var(--muted); }
p { margin: 0 0 4px; }
sup { color: var(--accent); font: 600 10px/1 system-ui, sans-serif; margin-right: 3px; vertical-align: .45em; }
.heb { direction: rtl; text-align: right; font: 20px/1.7 'SBL Hebrew', 'Ezra SIL', 'Noto Serif Hebrew', 'Times New Roman', serif; }
.heb sup { margin: 0 0 0 4px; }
.grc { font: 16px/1.6 'SBL Greek', 'Gentium Plus', 'Noto Serif', Georgia, serif; }
.note { color: var(--muted); font: 11px/1.4 system-ui, sans-serif; }
.more, .msg { color: var(--muted); font-style: italic; }
footer { display: flex; justify-content: space-between; gap: 8px; padding: 7px 14px 9px; border-top: 1px solid var(--line);
  font: 12px/1.3 system-ui, -apple-system, 'Segoe UI', sans-serif; color: var(--muted); }
footer a, .credit a { color: var(--accent); text-decoration: none; }
footer a:hover, .credit a:hover { text-decoration: underline; }
.credit { padding: 0 14px 8px; margin-top: -3px; font: 11px/1.3 system-ui, -apple-system, 'Segoe UI', sans-serif;
  color: var(--muted); }
header { flex-wrap: wrap; }
`;

let host, box, current = null, showTimer = 0, hideTimer = 0, tab = 'kjv', touchOpen = null, fontsLoaded = false;

function ensureBox() {
  if (box) return box;
  host = document.createElement('versetip-tooltip');
  const root = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = CSS;
  box = document.createElement('div');
  box.className = `vt ${cfg.theme}`;
  box.setAttribute('role', 'tooltip');
  box.id = 'versetip-tooltip';
  box.hidden = true;
  root.append(style, box);
  document.body.append(host);
  box.addEventListener('mouseenter', () => clearTimeout(hideTimer));
  box.addEventListener('mouseleave', () => hideSoon());
  return box;
}

/** [[version, tab label]] for a passage: KJV first, then the configured texts that have this book. */
function textsFor(p) {
  const nt = BY_ID.get(p.book).nt;
  const out = [['kjv', 'KJV']];
  if (cfg.original === 'off') return out;
  for (const t of String(cfg.texts).split(/[\s,]+/)) {
    if (t === 'original') out.push(nt ? [cfg.greek, 'Greek'] : ['wlc', 'Hebrew']);
    else if (t === 'lxx' && !nt) out.push(['lxx', 'LXX']);
    else if (t === 'vulgate' || t === 'vul') out.push(['vul', 'Vulgate']);
  }
  return out;
}

function loadFonts() {
  if (fontsLoaded || !cfg.fonts) return;
  fontsLoaded = true;
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+Hebrew:wght@400;500&family=Noto+Serif:wght@400&display=swap';
  document.head.append(l);
}

function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  e.append(...kids.filter((k) => k != null));
  return e;
}

async function section(version, p, heading) {
  const { list, more } = await verses(version, p, cfg.maxVerses);
  const cls = { wlc: 'heb', tr: 'grc', byz: 'grc', lxx: 'grc' }[version] ?? '';
  const sec = el('div', { class: 'sec' }, heading ? el('h4', {}, LABELS[version]) : null);
  if (!list.length) {
    sec.append(el('p', { class: 'msg' }, version === 'kjv' ? 'Could not load this passage.' : 'Not in this text.'));
    return sec;
  }
  const multi = list.length > 1 || p.verse == null;
  const crossChapter = list.some((v) => v.chapter !== list[0].chapter);
  for (const v of list) {
    const num = crossChapter || v.verse === 1 && v.chapter !== p.chapter ? `${v.chapter}:${v.verse}` : `${v.verse}`;
    const text = version === 'wlc' ? hebrew(v.text) : v.text;
    sec.append(el('p', { class: cls, lang: LANG[version] },
      multi ? el('sup', {}, num) : null, text));
  }
  const moved = list.filter((v) => v.label);
  if (moved.length) {
    sec.append(el('p', { class: 'note' },
      `${NUMBERING[version]} numbering: ${moved[0].label}${moved.length > 1 ? ' … ' + moved.at(-1).label : ''}`));
  }
  if (more) sec.append(el('p', { class: 'more' }, '…'));
  return sec;
}

async function render(target, p) {
  const b = ensureBox();
  const texts = textsFor(p);
  if (!texts.some(([v]) => v === tab)) tab = 'kjv';
  const body = el('div', { class: 'body' }, el('p', { class: 'msg' }, 'Loading…'));
  const tabs = texts.length > 1 && cfg.original === 'toggle'
    ? el('div', { class: 'tabs', role: 'tablist' }, ...texts.map(([v, label]) =>
      el('button', { role: 'tab', title: LABELS[v], 'aria-selected': String(tab === v), onclick: (e) => {
        e.stopPropagation();
        tab = v;
        render(target, p);
      } }, label)))
    : null;
  const url = target.href || href(p);
  const shown = cfg.original === 'show' ? texts.map(([v]) => v) : [tab];
  b.replaceChildren(
    el('header', {}, el('b', {}, format(p)), tabs),
    body,
    el('footer', {}, el('span', {}, shown.length > 1 ? '' : LABELS[tab]),
      url ? el('a', { href: url, target: cfg.target || '_self', rel: 'noopener' },
        cfg.link === 'stepbible' ? 'Open in STEP Bible ›' : 'Read in context ›') : null),
    cfg.credit ? el('div', { class: 'credit' }, 'VerseTip by ',
      el('a', { href: 'https://www.holyculture.org/', target: '_blank', rel: 'noopener' }, 'HolyCulture')) : null);
  if (shown.some((v) => v !== 'kjv' && v !== 'vul')) loadFonts();
  position(target);
  const done = await Promise.all(shown.map((v) => section(v, p, shown.length > 1)));
  if (current !== target) return;
  body.replaceChildren(...done);
  position(target);
}

function position(target) {
  const r = target.getClientRects()[0] || target.getBoundingClientRect();
  const w = box.offsetWidth, h = box.offsetHeight, vw = innerWidth, vh = innerHeight;
  let left = Math.min(Math.max(8, r.left), vw - w - 8);
  let top = r.bottom + 6;
  if (top + h > vh - 8 && r.top - h - 6 > 8) top = r.top - h - 6;
  box.style.left = `${left}px`;
  box.style.top = `${Math.max(8, top)}px`;
}

function show(target) {
  clearTimeout(hideTimer);
  if (current === target && !box.hidden) return;
  current = target;
  const b = ensureBox();
  b.hidden = false;
  target.setAttribute('aria-describedby', 'versetip-tooltip');
  render(target, refs.get(target));
  requestAnimationFrame(() => b.classList.add('on'));
}

function hide() {
  clearTimeout(showTimer);
  if (!box) return;
  box.classList.remove('on');
  box.hidden = true;
  if (current) current.removeAttribute('aria-describedby');
  current = touchOpen = null;
}

function hideSoon() {
  clearTimeout(showTimer);
  clearTimeout(hideTimer);
  hideTimer = setTimeout(hide, 250);
}

function refFrom(e) {
  const t = e.target instanceof Element ? e.target.closest('.versetip') : null;
  return t && refs.has(t) ? t : null;
}

let lastPointer = 'mouse';

function listen() {
  document.addEventListener('pointerdown', (e) => { lastPointer = e.pointerType; }, true);
  document.addEventListener('mouseover', (e) => {
    const t = refFrom(e);
    if (!t || lastPointer === 'touch') return;
    clearTimeout(hideTimer);
    clearTimeout(showTimer);
    showTimer = setTimeout(() => show(t), current ? 0 : 150);
  });
  document.addEventListener('mouseout', (e) => {
    const t = refFrom(e);
    if (t && !t.contains(e.relatedTarget)) hideSoon();
  });
  document.addEventListener('focusin', (e) => {
    const t = refFrom(e);
    if (t) show(t);
  });
  document.addEventListener('focusout', (e) => {
    if (refFrom(e) && !(host && host.contains(e.relatedTarget))) hideSoon();
  });
  // Touch: the first tap shows the verse, a second tap on the same reference follows the link.
  document.addEventListener('click', (e) => {
    const t = refFrom(e);
    if (t && lastPointer !== 'mouse' && touchOpen !== t) {
      e.preventDefault();
      touchOpen = t;
      show(t);
    } else if (!t && box && !box.hidden && !(host && e.composedPath().includes(host))) hide();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hide();
  });
  addEventListener('scroll', () => { if (current && !touchOpen) hide(); else if (current) position(current); }, { passive: true });
  addEventListener('resize', () => current && position(current));
}

function observe() {
  let pending = new Set(), queued = false;
  new MutationObserver((muts) => {
    for (const m of muts) for (const n of m.addedNodes) {
      if (n.nodeType === 1 && n !== host && !n.closest(SKIP)) pending.add(n);
      else if (n.nodeType === 3 && n.parentElement) pending.add(n.parentElement);
    }
    if (pending.size && !queued) {
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const roots = [...pending];
        pending = new Set();
        for (const r of roots) if (r.isConnected) tag(r);
      });
    }
  }).observe(document.querySelector(cfg.root) || document.body, { childList: true, subtree: true });
}

// The host page's own link styling applies; just mark references as hoverable.
function hostStyle() {
  const s = document.createElement('style');
  s.textContent = '.versetip{text-decoration-style:dotted;text-underline-offset:.18em}' +
    'span.versetip:focus-visible{outline:2px solid currentColor;outline-offset:2px}';
  document.head.append(s);
}

let started = false;

function start(options) {
  if (options) cfg = { ...cfg, ...options };
  if (started) return tag();
  started = true;
  hostStyle();
  listen();
  const n = tag();
  if (cfg.observe) observe();
  return n;
}

window.VerseTip = { version: VERSION, start, tag, scan, parse, format, hide, get config() { return cfg; } };

if (cfg.auto) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => start());
  else start();
}
