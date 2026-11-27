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
import { execFileSync } from 'node:child_process';
import { BOOKS, OT_COUNT } from '../src/books.js';
import { parseTvtms, buildMap, TVTMS_BOOKS, verseText } from './tvtms.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = join(ROOT, '.cache');
const DATA = join(ROOT, 'data');

const SRC = {
  kjv: 'https://raw.githubusercontent.com/aruljohn/Bible-kjv/a9aa4e55afbb3e095f57e4b14cd1f22c5ee8d7c9',
  tr: 'https://raw.githubusercontent.com/byztxt/greektext-scrivener/6049a43b135ed870f843b83eb6a04764fc796678/textonly',
  byz: 'https://raw.githubusercontent.com/byztxt/byzantine-majority-text/ec71074459e13b7ef9c3831fcc804d5e364f2dfc/editions/rp2018/csv/accented/no-variants',
  wlc: 'https://raw.githubusercontent.com/openscriptures/morphhb/db6c5c9b46b8f39346f10915ddb1a70dcd429901/wlc',
  // eBible.org zips are not versioned; SOURCES.md records the SHA-256 of the copies used.
  lxx: 'https://ebible.org/Scriptures/grcbrent_vpl.zip',
  lxxEnglish: 'https://ebible.org/Scriptures/eng-Brenton_vpl.zip',      // same numbering as grcbrent; used to check the map
  vul: 'https://ebible.org/Scriptures/latVUC_vpl.zip',
  tvtms: 'https://raw.githubusercontent.com/STEPBible/STEPBible-Data/5de0a47f35f0fc13dfe1430d104e5db8a4285f9c/Versification/' +
    encodeURIComponent('TVTMS - Translators Versification Traditions with Methodology for Standardisation for Eng+Heb+Lat+Grk+Others - STEPBible.org CC BY.txt'),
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

// --- Brenton's Septuagint and the Clementine Vulgate (eBible.org VPL), remapped with STEPBible's TVTMS ------------
// eBible VPL book codes, in BOOKS order.
const VPL_BOOKS = ('GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SOL ISA JER LAM ' +
  'EZE DAN HOS JOE AMO OBA JON MIC NAH HAB ZEP HAG ZEC MAL MAT MAR LUK JOH ACT ROM 1CO 2CO GAL EPH PHI COL 1TH 2TH 1TI ' +
  '2TI TIT PHM HEB JAM 1PE 2PE 1JO 2JO 3JO JUD REV').split(' ');

async function vpl(name, url) {
  const zip = join(CACHE, name, `${name}.zip`);
  const txt = join(CACHE, name, `${name}_vpl.txt`);
  if (!existsSync(txt)) {
    if (!existsSync(zip)) {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      await mkdir(dirname(zip), { recursive: true });
      await writeFile(zip, Buffer.from(await res.arrayBuffer()));
    }
    execFileSync('unzip', ['-o', '-q', zip, `${name}_vpl.txt`, '-d', join(CACHE, name)]);
  }
  // VPL code -> [[verse]] in the edition's numbering; lettered subverses (Brenton's 1Ki 12:24a-z) go in the
  // chapter array's `.sub` map: verse -> [, 'a', 'b', ...].
  const books = {};
  for (const line of (await readFile(txt, 'utf8')).split(/\r?\n/)) {
    const m = line.match(/^(\w+) (\d+):(\d+)([a-z]*) (.*)$/);
    if (!m) continue;
    const ch = ((books[m[1]] ??= [])[+m[2] - 1] ??= []);
    if (!m[4]) ch[+m[3] - 1] = m[5].trim();
    else {
      ch.sub ??= new Map();
      if (!ch.sub.has(+m[3])) ch.sub.set(+m[3], []);
      for (const [i, l] of [...m[4]].entries()) if (i === m[4].length - 1) ch.sub.get(+m[3])[l.charCodeAt(0) - 96] = m[5].trim();
    }
  }
  return books;
}

// Edition text keyed by TVTMS book codes, then put into KJV numbering.
// `overrides`: { 'Jer.49.1': ['Jer.30.17'], ... } for passages where the edition follows no TVTMS column.
// `mergedAtEnd`: a KJV verse with no text whose predecessor maps to the last verse of its chapter is read as merged
// into that verse (the Clementine text joins Ps 15:10-11, John 11:56-57, 2 Cor 1:23-24 this way).
// `check(kjvKey, targets) -> targets` lets the caller confirm or repair each verse's mapping.
function remap(text, sections, kjvBooks, prefer, clean, { overrides = {}, mergedAtEnd = false, align = null, check = null } = {}) {
  const kjvCounts = (b, c) => kjvBooks[BOOKS[TVTMS_BOOKS.indexOf(b)]?.[0]]?.[c - 1]?.length ?? 0;
  const { map } = buildMap(sections, text, kjvCounts, prefer);
  for (const [k, v] of Object.entries(overrides)) map.set(k, v);
  if (align) align(map);
  if (check) {
    for (const [i, [id]] of BOOKS.entries()) {
      const tb = TVTMS_BOOKS[i];
      if (!text[tb]) continue;
      kjvBooks[id].forEach((vs, c) => vs.forEach((_, v) => {
        const key = `${tb}.${c + 1}.${v + 1}`;
        map.set(key, check(key, map.get(key) ?? [key], map));
      }));
    }
  }
  if (mergedAtEnd) {
    for (const [i, [id]] of BOOKS.entries()) {
      const tb = TVTMS_BOOKS[i];
      kjvBooks[id].forEach((vs, c) => vs.forEach((_, v) => {
        const key = `${tb}.${c + 1}.${v + 1}`;
        const [b, tc, tv, n] = (map.get(key) ?? [key])[0]?.split('.') ?? [];
        if (v === 0 || (b && verseText(text, b, +tc, +tv, +(n ?? 0)))) return;
        const prev = map.get(`${tb}.${c + 1}.${v}`) ?? [`${tb}.${c + 1}.${v}`];
        const [pb, pc, pv] = prev.at(-1).split('.');
        if (text[pb]?.[pc - 1]?.length === +pv) map.set(key, [prev.at(-1)]);
      }));
    }
  }
  const out = {};
  for (const [i, [id]] of BOOKS.entries()) {
    const tb = TVTMS_BOOKS[i];
    if (!text[tb]) continue;
    out[id] = kjvBooks[id].map((vs, c) => Array.from(vs, (_, v) => {
      const key = `${tb}.${c + 1}.${v + 1}`;
      const targets = map.get(key) ?? [key];
      const parts = targets.map((id) => id.split('.')).map(([b, tc, tv, n]) => [
        `${tc}:${tv}${n ? String.fromCharCode(96 + +n) : ''}`, verseText(text, b, +tc, +tv, +(n ?? 0)), `${b}.${tc}.${tv}` !== key || !!n,
      ]).filter((p) => p[1]);
      if (!parts.length) return null;
      const s = clean(parts.map((p) => p[1]).join(' '));
      if (!parts.some((p) => p[2])) return s;
      const label = parts.length > 1 ? `${parts[0][0]}–${parts.at(-1)[0]}` : parts[0][0];
      return [s, label];
    }));
  }
  return out;
}

function byTvtms(books, fix = (b) => b) {
  const text = {};
  VPL_BOOKS.forEach((code, i) => { if (books[code]) text[TVTMS_BOOKS[i]] = books[code]; });
  text.Est ??= books.ESG;
  text.Dan ??= books.DNG;
  if (!text.Est) delete text.Est;
  if (!text.Dan) delete text.Dan;
  return fix(text, books);
}

// --- checking the LXX map against Brenton's English translation ---------------------------------------------
// Brenton's English has the same verse numbers as his Greek.  A mapped verse is kept when its English resembles the
// KJV verse; otherwise the nearby chapters are searched for the verse that does, and failing that the verse is left
// empty (the Septuagint lacks many verses), so a wrong verse is never shown.
const STOP = new Set(('the and of to in that he i his for unto shall is be a they them him it with all not thou thy thee was ' +
  'which my me said ye you from upon their have her by as will are this but so on at there were had when then no out ' +
  'one into also up an or before we our us saith even what who whom these those shalt hath hast did do doth do let ' +
  'its she any your thine o if come came go went made make over after because am art may might should would').split(' '));

function stems(s) {
  const out = new Set();
  for (let w of (s ?? '').toLowerCase().replace(/[’']s\b/g, '').match(/[a-z]+/g) ?? []) {
    if (STOP.has(w) || w.length < 3) continue;
    w = w.replace(/(eth|est|ing|ed|es|s)$/, '');
    if (w.length >= 3) out.add(w);
  }
  return out;
}

function similarity(a, b) {
  if (!a.size || !b.size) return 0;
  let n = 0;
  for (const w of a) if (b.has(w)) n++;
  return (2 * n) / (a.size + b.size);
}

// Where a whole KJV chapter maps into one Brenton chapter, align the two in order (each KJV verse to at most one
// Brenton verse, gaps allowed) by the similarity of the English, and use that alignment when it fits clearly better
// than the map.  This catches runs where Brenton's numbering drifts by a verse or two (Lev 8:21-36).
// `pools`: KJV chapters whose Brenton text sits in other chapters (aligned against those chapters in order;
// 'Pro.24@22' = chapter 24 from verse 22).  Brenton prints Prov 30:1-14 as 24:22a-t and 30:15-31:9 as 24:35-62.
function lxxAligner(english, kjvBooks, stats, pools = {}) {
  return (map) => {
    for (const [bi, [id]] of BOOKS.entries()) {
      const tb = TVTMS_BOOKS[bi];
      if (!english[tb] && !Object.keys(english).length) continue;
      kjvBooks[id].forEach((vs, c) => {
        if (bi >= OT_COUNT) return;
        const keys = vs.map((_, v) => `${tb}.${c + 1}.${v + 1}`);
        const cur = keys.map((k) => map.get(k) ?? [k]);
        const pool = pools[`${tb}.${c + 1}`];
        if (!pool && cur.flat().some((t) => t.split('.').length > 3)) return;   // the map uses subverses here
        const chs = pool ?? [...new Set(cur.flat().map((t) => t.split('.').slice(0, 2).join('.')))];
        if (chs.length !== 1 && !pool) return;
        const ids = chs.flatMap((bc) => {
          const [b, ch, from = 1] = bc.split(/[.@]/);
          const arr = english[b]?.[ch - 1] ?? [];
          return Array.from(arr, (_, j) => [`${b}.${ch}.${j + 1}`,
            ...(arr.sub?.get(j + 1) ?? []).map((_, n) => `${b}.${ch}.${j + 1}.${n}`).filter((x, n) => n > 0 && arr.sub.get(j + 1)[n])])
            .slice(from - 1).flat();
        });
        if (!ids.length) return;
        const bre = ids.map((id) => { const [b, ch, v, n] = id.split('.'); return verseText(english, b, +ch, +v, +(n ?? 0)); });
        const K = keys.map((k, i) => stems(vs[i]));
        const E = bre.map((t) => stems(t));
        const sim = (i, j) => (E[j] ? similarity(K[i], E[j]) : 0);
        const n = K.length, m = E.length, GAP = -0.15;
        const S = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
        const P = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1));
        for (let i = 1; i <= n; i++) [S[i][0], P[i][0]] = [S[i - 1][0] + GAP, 1];
        for (let j = 1; j <= m; j++) [S[0][j], P[0][j]] = [S[0][j - 1] + GAP, 2];
        for (let i = 1; i <= n; i++) {
          for (let j = 1; j <= m; j++) {
            const opts = [S[i - 1][j - 1] + sim(i - 1, j - 1), S[i - 1][j] + GAP, S[i][j - 1] + GAP];
            const k = opts.indexOf(Math.max(...opts));
            [S[i][j], P[i][j]] = [opts[k], k];
          }
        }
        const pairs = new Map();
        for (let i = n, j = m; i > 0 || j > 0;) {
          const p = i === 0 ? 2 : j === 0 ? 1 : P[i][j];
          if (p === 0) pairs.set(i - 1, j - 1);
          if (p !== 2) i--;
          if (p !== 1) j--;
        }
        // Compare with the map, counting only pairs both can score.
        let mapScore = 0, alnScore = 0, changed = 0;
        for (let i = 0; i < n; i++) {
          const mv = cur[i][0] ? ids.indexOf(cur[i][0]) : -1;
          mapScore += mv >= 0 ? sim(i, mv) : 0;
          const a = pairs.get(i);
          alnScore += a == null ? 0 : sim(i, a);
          if (a !== mv) changed++;
        }
        if (!pool && (changed < 2 || alnScore - mapScore < 0.6 || (alnScore - mapScore) / changed < 0.15)) return;
        stats.aligned.push(`${id} ${c + 1}: ${changed} verses (+${(alnScore - mapScore).toFixed(2)})`);
        keys.forEach((k, i) => {
          const a = pairs.get(i);
          // Keep the map's verse where the alignment leaves a gap but the map's verse is otherwise unused.
          if (a != null && (!pool || sim(i, a) >= 0.2)) map.set(k, [ids[a]]);
        });
      });
    }
  };
}

function lxxChecker(english, kjvBooks, stats) {
  const kjvStems = (key) => {
    const [tb, c, v] = key.split('.');
    const i = TVTMS_BOOKS.indexOf(tb);
    return i < 0 ? new Set() : stems(kjvBooks[BOOKS[i][0]]?.[c - 1]?.[v - 1]);
  };
  const engStems = new Map();
  const eng = (id) => {
    if (!engStems.has(id)) {
      const [b, c, v, n] = id.split('.');
      engStems.set(id, stems(verseText(english, b, +c, +v, +(n ?? 0))));
    }
    return engStems.get(id);
  };
  // Brenton verses that already match their own KJV verse well can't be borrowed by another one (this stops
  // formulas like 'the word of the LORD came unto me, saying' from matching the wrong verse).
  let taken = null;
  const takenBy = (map) => {
    taken = new Map();
    for (const [i, [id]] of BOOKS.entries()) {
      kjvBooks[id].forEach((vs, c) => vs.forEach((_, v) => {
        const key = `${TVTMS_BOOKS[i]}.${c + 1}.${v + 1}`;
        for (const t of map.get(key) ?? [key]) if (similarity(kjvStems(key), eng(t)) >= 0.3) taken.set(t, key);
      }));
    }
    return taken;
  };
  return (key, targets, map) => {
    taken ??= takenBy(map);
    const k = kjvStems(key);
    const have = targets.filter((t) => eng(t).size);
    const mapped = Math.max(0, ...have.map((t) => similarity(k, eng(t))));
    // Short verses can't be judged, and a good match needs no search.
    if (k.size < 3 || (have.length && mapped >= 0.3)) {
      stats.kept++;
      return targets;
    }
    // Search within 3 verses of where the map (or, for a verse it lacks, the neighbours' map) points.
    const [tb, c, v] = key.split('.');
    const around = targets.length ? targets
      : [map.get(`${tb}.${c}.${v - 1}`)?.at(-1), map.get(`${tb}.${c}.${+v + 1}`)?.[0], key].filter(Boolean);
    let best = null, bestSim = 0, bestDist = 0;
    for (const t of around) {
      const [b, ch, tv] = t.split('.').map((x, i) => (i ? +x : x));
      for (let d = -3; d <= 3; d++) {
        const id = `${b}.${ch}.${tv + d}`;
        if (!english[b]?.[ch - 1]?.[tv + d - 1] || (taken.has(id) && taken.get(id) !== key)) continue;
        const sim = similarity(k, eng(id));
        if (sim > bestSim) [best, bestSim, bestDist] = [id, sim, Math.abs(d)];
      }
    }
    // Move only on clear evidence: a much closer verse, or the mapped verse doesn't exist in this edition.
    const need = bestDist <= 1 ? 0.5 : 0.6;
    if (best && !targets.includes(best) && bestSim >= need && (!have.length || bestSim >= mapped + 0.3)) {
      stats.repaired.push(`${key} -> ${best} (${bestSim.toFixed(2)}; was ${targets.join(' ') || '-'} ${mapped.toFixed(2)})`);
      return [best];
    }
    if (have.length) {
      stats.kept++;
      return targets;
    }
    stats.dropped.push(key);
    return [];
  };
}

// Brenton's Esdras B holds Ezra (1-10) and Nehemiah (11-23); Esther and Daniel are the Greek books.
function splitBrenton(t) {
  const ezr = t.Ezr;
  t.Ezr = ezr.slice(0, 10);
  t.Neh = ezr.slice(10);
  return t;
}

async function lxx(sections, kjvBooks) {
  const books = await vpl('grcbrent', SRC.lxx);
  const text = byTvtms(books);
  // Brenton orders the oracles of Jer 49 as Edom, Ammon, Kedar, Damascus (30:1-33) and Elam (25:14-19).
  const overrides = {};
  const span = (k1, k2, c, t1) => { for (let v = k1; v <= k2; v++) overrides[`Jer.49.${v}`] = [`Jer.${c}.${t1 + v - k1}`]; };
  span(1, 6, 30, 17);
  span(7, 22, 30, 1);
  span(23, 27, 30, 29);
  span(28, 33, 30, 23);
  span(34, 39, 25, 14);
  // Jer 25:15-38 is Brenton's 32:15-38 (TVTMS's Greek column starts that chapter at 32:1).
  for (let v = 15; v <= 38; v++) overrides[`Jer.25.${v}`] = [`Jer.32.${v}`];
  const english = splitBrenton(byTvtms(await vpl('eng-Brenton', SRC.lxxEnglish)));
  const stats = { kept: 0, repaired: [], dropped: [], aligned: [] };
  const out = remap(splitBrenton(text), sections, kjvBooks, /Greek|Brenton/, (s) => s.replace(/\s+/g, ' ').trim(),
    { overrides, align: lxxAligner(english, kjvBooks, stats, { 'Pro.30': ['Pro.24@22'], 'Pro.31': ['Pro.24@35', 'Pro.31'] }), check: lxxChecker(english, kjvBooks, stats) });
  console.log(`lxx align: ${stats.aligned.length} chapters realigned`);
  console.log(`lxx check: ${stats.kept} kept, ${stats.repaired.length} repaired, ${stats.dropped.length} dropped`);
  await writeFile(join(CACHE, 'lxx-check.txt'), `aligned:\n${stats.aligned.join('\n')}\n\nrepaired:\n${stats.repaired.join('\n')}\n\ndropped:\n${stats.dropped.join('\n')}\n`);
  return out;
}

async function vul(sections, kjvBooks) {
  const text = byTvtms(await vpl('latVUC', SRC.vul));
  // The Clementine text marks speech and verse with [ ]; drop the brackets.
  return remap(text, sections, kjvBooks, /Latin/, (s) => s.replace(/[[\]]/g, '').replace(/\s+/g, ' ').trim(),
    { mergedAtEnd: true });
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
const TV = parseTvtms(await fetchCached(SRC.tvtms, 'tvtms.txt'));
const L = await lxx(TV, K);
const V = await vul(TV, K);
const T = await tr();
const B = await byz();
const W = await wlc();
compare('tr', K, T);
compare('byz', K, B);
compare('wlc', K, W);
compare('lxx', K, L);
compare('vul', K, V);
for (const [v, d] of Object.entries({ kjv: K, tr: T, byz: B, wlc: W, lxx: L, vul: V })) await write(v, d);

const counts = BOOKS.map(([id]) => K[id].map((vs) => vs.length));
await writeFile(join(ROOT, 'src', 'counts.js'),
  '// Generated by scripts/build-data.mjs: verses per chapter (KJV), in BOOKS order.\n' +
  `export const COUNTS = ${JSON.stringify(counts)};\n`);
console.log('src/counts.js written');
