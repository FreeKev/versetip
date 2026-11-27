#!/usr/bin/env node
// Download the public-domain source texts and write data/<version>/<Book>/<chapter>.json, one array of verses per
// chapter in KJV numbering (index 0 = verse 1).  Also writes src/counts.js (verses per chapter, from the KJV).
//
//   node scripts/build-data.mjs            fetch sources into .cache/ (once) and rebuild data/
//
// Sources are pinned to commits so a rebuild is reproducible; see SOURCES.md.

import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOOKS, OT_COUNT } from '../src/books.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = join(ROOT, '.cache');
const DATA = join(ROOT, 'data');

const SRC = {
  kjv: 'https://raw.githubusercontent.com/aruljohn/Bible-kjv/a9aa4e55afbb3e095f57e4b14cd1f22c5ee8d7c9',
  tr: 'https://raw.githubusercontent.com/byztxt/greektext-scrivener/6049a43b135ed870f843b83eb6a04764fc796678/textonly',
  byz: 'https://raw.githubusercontent.com/byztxt/byzantine-majority-text/ec71074459e13b7ef9c3831fcc804d5e364f2dfc/editions/rp2018/csv/accented/no-variants',
  wlc: 'https://raw.githubusercontent.com/openscriptures/morphhb/db6c5c9b46b8f39346f10915ddb1a70dcd429901/wlc',
};

// Per-book file names in each source, in BOOKS order.
const KJV_FILES = BOOKS.map(([, name]) => name.replace(/ /g, ''));
const TR_FILES = 'MT MR LU JOH AC RO 1CO 2CO GA EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JO 2JO 3JO JUDE RE'.split(' ');
const BYZ_FILES = 'MAT MAR LUK JOH ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAM 1PE 2PE 1JO 2JO 3JO JUD REV'.split(' ');
const WLC_FILES = 'Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal'.split(' ');

async function fetchCached(url, name) {
  const path = join(CACHE, name);
  if (existsSync(path)) return readFile(path, 'utf8');
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const text = await res.text();
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, text);
  return text;
}

// --- KJV -------------------------------------------------------------------------------------------------------
async function kjv() {
  const out = {};
  for (const [i, [id]] of BOOKS.entries()) {
    const j = JSON.parse(await fetchCached(`${SRC.kjv}/${KJV_FILES[i]}.json`, `kjv/${KJV_FILES[i]}.json`));
    out[id] = j.chapters.map((c) => {
      const vs = [];
      for (const v of c.verses) vs[+v.verse - 1] = v.text.trim();
      return vs;
    });
  }
  return out;
}

// --- Scrivener 1894 TR (Robinson's ASCII transliteration, unaccented) ------------------------------------------------
const GREEK = { a: 'α', b: 'β', g: 'γ', d: 'δ', e: 'ε', z: 'ζ', h: 'η', y: 'θ', i: 'ι', k: 'κ', l: 'λ', m: 'μ', n: 'ν',
  x: 'ξ', o: 'ο', p: 'π', r: 'ρ', s: 'σ', t: 'τ', u: 'υ', f: 'φ', c: 'χ', q: 'ψ', w: 'ω', v: 'ς' };

export function translit(s) {
  return s.replace(/[a-z]/g, (c) => GREEK[c] ?? c).replace(/σ\b/g, 'ς');
}

async function tr() {
  const out = {};
  for (const [i, file] of TR_FILES.entries()) {
    const id = BOOKS[OT_COUNT + i][0];
    const text = await fetchCached(`${SRC.tr}/${file}.SCV`, `tr/${file}.SCV`);
    const chapters = [];
    let cur = null;
    for (const line of text.split(/\r?\n/)) {
      const m = line.match(/^\s*(\d+):(\d+)\s*(.*)$/);
      if (m) {
        cur = { c: +m[1], v: +m[2] };
        (chapters[cur.c - 1] ??= [])[cur.v - 1] = '';
        line_(m[3]);
      } else if (cur) line_(line);
    }
    function line_(s) {
      s = s.replace(/\[[^\]]*\]?/g, '').trim();   // book titles: [PAULOU TOU APOSTOLOU ...]
      if (!s) return;
      const vs = chapters[cur.c - 1];
      vs[cur.v - 1] = (vs[cur.v - 1] + ' ' + translit(s)).trim();
    }
    out[id] = chapters;
  }
  return out;
}

// --- Robinson-Pierpont 2018 Byzantine (accented) ---------------------------------------------------------------
function parseCsv(text) {
  const rows = [];
  for (const line of text.split(/\r?\n/).slice(1)) {
    if (!line) continue;
    const m = line.match(/^(\d+),(\d+),(?:"((?:[^"]|"")*)"|(.*))$/);
    if (!m) throw new Error('bad csv line: ' + line);
    rows.push([+m[1], +m[2], (m[3] ?? m[4]).replace(/""/g, '"')]);
  }
  return rows;
}

async function byz() {
  const out = {};
  const put = (id, c, v, t) => ((out[id][c - 1] ??= [])[v - 1] = t.replace(/¶\s*/g, '').trim());
  for (const [i, file] of BYZ_FILES.entries()) {
    const id = BOOKS[OT_COUNT + i][0];
    out[id] = [];
    for (const [c, v, t] of parseCsv(await fetchCached(`${SRC.byz}/${file}.csv`, `byz/${file}.csv`))) {
      // RP prints the doxology at Rom 14:24-26; the KJV has it at 16:25-27.
      if (id === 'Rom' && c === 14 && v > 23) put(id, 16, v + 1, t);
      else put(id, c, v, t);
    }
  }
  // Pericope adulterae (John 7:53-8:11) and Acts 24:6b-8a are separate files; fill verses the main file lacks.
  for (const [id, file] of [['John', 'PA'], ['Acts', 'ACT24']]) {
    for (const [c, v, t] of parseCsv(await fetchCached(`${SRC.byz}/${file}.csv`, `byz/${file}.csv`))) {
      const cur = out[id][c - 1]?.[v - 1];
      if (!cur) put(id, c, v, t);
      else if (file === 'ACT24' && !cur.includes(t.trim())) put(id, c, v, cur + ' ' + t);
    }
  }
  return out;
}

// --- Westminster Leningrad Codex, remapped to KJV numbering with morphhb's VerseMap.xml --------------------------
function wlcVerses(xml) {
  const verses = new Map();                                 // 'Gen.1.1' -> text
  for (const m of xml.matchAll(/<verse osisID="([^"]+)">([\s\S]*?)<\/verse>/g)) {
    const body = m[2].replace(/<note[\s\S]*?<\/note>/g, '');
    let s = '';
    for (const t of body.matchAll(/<(w|seg)\b([^>]*)>([^<]*)<\/\1>/g)) {
      const [, tag, attrs, txt] = t;
      const word = txt.replace(/\//g, '');
      if (tag === 'seg') {
        if (/x-maqqef/.test(attrs)) s += word;
        else s += (/x-sof-pasuq/.test(attrs) ? '' : ' ') + word;
      } else s += (s && !s.endsWith('־') ? ' ' : '') + word;
    }
    verses.set(m[1], s.replace(/\s+/g, ' ').trim());
  }
  return verses;
}

async function wlc() {
  const map = await fetchCached(`${SRC.wlc}/VerseMap.xml`, 'wlc/VerseMap.xml');
  const toKjv = new Map();                                   // wlc id -> [kjv ids]
  for (const m of map.matchAll(/<verse wlc="([^"!]+)(!?)[ab]?" kjv="([^"!]+)/g)) {
    const [, w, partial, k] = m;
    if (!toKjv.has(w)) toKjv.set(w, []);
    // A partial entry moves only part of the verse; the rest keeps its own number.
    for (const id of partial ? [k, w] : [k]) if (!toKjv.get(w).includes(id)) toKjv.get(w).push(id);
  }
  const out = {};
  for (const [i, file] of WLC_FILES.entries()) {
    const id = BOOKS[i][0];
    const xml = await fetchCached(`${SRC.wlc}/${file}.xml`, `wlc/${file}.xml`);
    const byKjv = new Map();                                 // kjv 'c.v' -> [[wlc 'c:v', text]]
    for (const [wid, text] of wlcVerses(xml)) {
      const [, c, v] = wid.split('.');
      for (const kid of toKjv.get(wid) ?? [wid]) {
        const [, kc, kv] = kid.split('.');
        const key = `${kc}.${kv}`;
        if (!byKjv.has(key)) byKjv.set(key, []);
        byKjv.get(key).push([`${c}:${v}`, text, `${kc}:${kv}` !== `${c}:${v}`]);
      }
    }
    const chapters = [];
    for (const [key, parts] of byKjv) {
      const [kc, kv] = key.split('.').map(Number);
      // Psalm superscriptions are separate verses in the WLC and get mapped onto KJV verse 1; keep the verse itself.
      const use = id === 'Ps' && parts.length > 1 ? parts.slice(-1) : parts;
      const text = use.map((p) => p[1]).join(' ');
      const moved = use.some((p) => p[2]);
      const label = use.length > 1 ? `${use[0][0]}–${use.at(-1)[0].split(':').at(-1)}` : use[0][0];
      (chapters[kc - 1] ??= [])[kv - 1] = moved ? [text, label] : text;
    }
    out[id] = chapters;
  }
  return out;
}

// --- write -----------------------------------------------------------------------------------------------------
async function write(version, books) {
  const dir = join(DATA, version);
  await rm(dir, { recursive: true, force: true });
  let files = 0;
  for (const [id, chapters] of Object.entries(books)) {
    await mkdir(join(dir, id), { recursive: true });
    for (const [c, vs] of chapters.entries()) {
      if (!vs) continue;
      await writeFile(join(dir, id, `${c + 1}.json`), JSON.stringify(Array.from(vs, (v) => v ?? null)));
      files++;
    }
  }
  console.log(`${version}: ${files} chapters`);
}

function compare(name, kjvBooks, other) {
  const gaps = [];
  for (const [id, chapters] of Object.entries(other)) {
    kjvBooks[id].forEach((vs, c) => vs.forEach((_, v) => {
      if (!other[id][c]?.[v]) gaps.push(`${id} ${c + 1}:${v + 1}`);
    }));
  }
  console.log(`${name}: ${gaps.length} KJV verses without text${gaps.length ? ': ' + gaps.slice(0, 40).join(', ') : ''}`);
}

const K = await kjv();
const T = await tr();
const B = await byz();
const W = await wlc();
compare('tr', K, T);
compare('byz', K, B);
compare('wlc', K, W);
for (const [v, d] of Object.entries({ kjv: K, tr: T, byz: B, wlc: W })) await write(v, d);

const counts = BOOKS.map(([id]) => K[id].map((vs) => vs.length));
await writeFile(join(ROOT, 'src', 'counts.js'),
  '// Generated by scripts/build-data.mjs: verses per chapter (KJV), in BOOKS order.\n' +
  `export const COUNTS = ${JSON.stringify(counts)};\n`);
console.log('src/counts.js written');
