// Map KJV verse numbers onto another edition's numbering with STEPBible's TVTMS tables
// (Translators Versification Traditions with Methodology for Standardisation, CC BY 4.0).
//
// TVTMS lists, section by section, how each numbering tradition (Hebrew, Latin, Greek, Brenton, ...) numbers the
// passages where traditions differ, with tests for telling which tradition a given edition follows.  For one
// edition we run every section's tests against its actual text, take the best-fitting column, and pair it with
// the "English KJV" column.  Verses outside every section keep their KJV number.

// TVTMS book codes, in BOOKS order (src/books.js).
export const TVTMS_BOOKS = ('Gen Exo Lev Num Deu Jos Jdg Rut 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Neh Est Job Psa Pro Ecc Sng ' +
  'Isa Jer Lam Ezk Dan Hos Jol Amo Oba Jon Mic Nam Hab Zep Hag Zec Mal Mat Mrk Luk Jhn Act Rom 1Co 2Co Gal Eph Php ' +
  'Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jas 1Pe 2Pe 1Jn 2Jn 3Jn Jud Rev').split(' ');
const ALIAS = { Esg: 'Est', Ade: 'Est', Dag: 'Dan', Pss: 'Psa' };

const ROW_TYPES = /^(OneToOne|Merged|Subdivided|TextMayBeMissing|LongVerse|PassageM|StartDifferent|Colophon|Renumber|EmptyVerse|Absent|MissingVerse|Psalm)/i;

/** Parse the Condensed part of the TVTMS file into sections: { cols: [names], tests: [[test]], rows: [[type, ...cells]] }. */
export function parseTvtms(text) {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((l) => l.startsWith('#DataStart(Condensed)'));
  const end = lines.findIndex((l) => l.startsWith('#DataEnd(Condensed)'));
  const sections = [];
  let sec = null;
  for (const raw of lines.slice(start + 1, end)) {
    const cells = raw.split('\t').map((c) => c.trim());
    while (cells.length && cells.at(-1) === '') cells.pop();
    const head = cells[0] ?? '';
    if (!cells.length || head.startsWith("'") || head.startsWith('#') || head === ',') continue;
    if (head.startsWith('$')) {
      if (head.startsWith('$Section')) continue;
      sec = { name: head.slice(1), cols: cells.slice(1), tests: [], traditions: [], rows: [] };
      sections.push(sec);
      continue;
    }
    if (!sec) continue;
    if (head === 'BIBLES') sec.cols = cells.slice(1);
    else if (/^TEST/i.test(head)) cells.slice(1).forEach((t, i) => (sec.tests[i] ??= []).push(t));
    else if (/^&/.test(cells[1] ?? '')) sec.traditions.push([head, cells[1]]);
    else if (ROW_TYPES.test(head)) sec.rows.push(cells);
  }
  // Tradition lines ('Latin + Greek | & Psa.9:39=Last & ...') give tests to every column they name.
  for (const s of sections) {
    for (const [names, tests] of s.traditions) {
      for (const name of names.split('+').map((n) => n.trim())) {
        const i = s.cols.findIndex((c) => c === name || c.startsWith(name) || name.startsWith(c.replace(/\s*\(.*$/, '')));
        if (i >= 0) (s.tests[i] ??= []).push(tests);
      }
    }
  }
  return sections;
}

// --- the edition being mapped ------------------------------------------------------------------------------
// `text` = { [tvtmsBook]: [[verse text, ...] per chapter] } in the edition's own numbering.

/** Verse text in the edition; `sub` n >= 1 is a lettered subverse (a = 1), kept on the chapter array as `.sub`. */
export function verseText(text, book, c, v, sub = 0) {
  const ch = text[book]?.[c - 1];
  return sub ? ch?.sub?.get(v)?.[sub] : ch?.[v - 1];
}

function words(text, book, c, v, sub) {
  const s = verseText(text, book, c, v, sub);
  return s ? s.split(/\s+/).length : 0;
}

const subNum = (x) => (x == null ? 0 : /^\d+$/.test(x) ? +x : x.charCodeAt(0) - 96);

function parseRef(s) {
  const m = s.match(/^([1-4]?[A-Za-z]{2,3})\.(\d+):(\d+|Title)(?:[.!](\d+|[a-z]))?/);
  if (!m) return null;
  return { book: ALIAS[m[1]] ?? m[1], c: +m[2], v: m[3] === 'Title' ? 0 : +m[3], sub: subNum(m[4]) };
}

/** true / false / null (can't tell) for one atom like 'Psa.9:39=Last', 'Gen.6:1<Gen.6:2', 'Psa.9:TextBeforeV1=Exist'. */
function atom(text, t) {
  t = t.trim();
  let m = t.match(/^([1-4]?[A-Za-z]{2,3})\.(\d+):TextBeforeV1=(Exist|NotExist)$/i);
  if (m) return m[3].toLowerCase() === 'notexist';              // VPL text has no unnumbered titles
  m = t.match(/^(\S+?)=(Last|Exist|NotExist)$/i);
  if (m) {
    const r = parseRef(m[1]);
    if (!r || !r.v) return null;
    const ch = text[r.book]?.[r.c - 1];
    if (!text[r.book]) return null;
    const has = !!verseText(text, r.book, r.c, r.v, r.sub);
    const kind = m[2].toLowerCase();
    if (kind === 'last') return !!ch && ch.length === r.v && !r.sub;
    return kind === 'exist' ? has : !has;
  }
  m = t.match(/^(\S+?)(?:\*(\d+))?([<>])(\S+?)(?:\*(\d+))?$/);       // 'A<B', 'A<B*2', 'A*2>B'
  if (m) {
    const a = parseRef(m[1]), b = parseRef(m[4]);
    if (!a || !b || !text[a.book]) return null;
    const wa = words(text, a.book, a.c, a.v, a.sub) * (m[2] ? +m[2] : 1);
    const wb = words(text, b.book, b.c, b.v, b.sub) * (m[5] ? +m[5] : 1);
    if (!wa || !wb) return null;
    return m[3] === '<' ? wa < wb : wa > wb;
  }
  return null;
}

function score(text, tests) {
  let s = 0;
  for (const t of tests ?? []) {
    for (const a of t.split('&')) {
      if (!a.trim()) continue;
      const r = atom(text, a);
      if (r === true) s += 1;
      else if (r === false) s -= 2;
    }
  }
  return s;
}

/** Expand a cell ('Psa.9:2-20', 'Num.12:16--13:3', 'Gen.5:31.1', 'Pro.24:22.1-5', 'Absent [=Gen.3:1]') to
 * [[book, c, v, sub]] (sub 0 = the verse itself).  `counts(book, c)` gives chapter lengths for cross-chapter ranges. */
function expand(cell, counts) {
  if (!cell) return [];
  const merged = cell.match(/^Absent\s*\[=\s*([^\]]+)\]/);
  if (merged) return expand(merged[1], counts);
  if (/^(Absent|NoVerse|Not|-)/i.test(cell)) return [];
  const sr = cell.match(/^([1-4]?[A-Za-z]{2,3})\.(\d+):(\d+)[.!](\d+|[a-z])-(\d+|[a-z])\b/);
  if (sr) {
    const out = [];
    for (let n = subNum(sr[4]); n <= subNum(sr[5]); n++) out.push([ALIAS[sr[1]] ?? sr[1], +sr[2], +sr[3], n]);
    return out;
  }
  const m = cell.match(/^([1-4]?[A-Za-z]{2,3})\.(\d+):(\d+|Title)(?:[.!](\d+|[a-z])\*?)?(?:-(?:-?(\d+):)?(\d+)(?:[.!][\da-z]+)?)?/);
  if (!m) return [];
  const book = ALIAS[m[1]] ?? m[1];
  if (m[3] === 'Title') return [];
  const c1 = +m[2], v1 = +m[3];
  if (m[6] == null) return [[book, c1, v1, subNum(m[4])]];
  const c2 = m[5] ? +m[5] : c1, v2 = +m[6];
  const out = [];
  for (let c = c1; c <= c2; c++) {
    const last = c === c2 ? v2 : counts(book, c);
    for (let v = c === c1 ? v1 : 1; v <= last; v++) out.push([book, c, v, 0]);
  }
  return out;
}

/** Map for one edition: Map('Book.c.v' KJV) -> ['Book.c.v' in the edition], only where the numbering differs.
 * `kjvCounts(book, c)` and the edition's `text` resolve cross-chapter ranges. */
export function buildMap(sections, text, kjvCounts, prefer) {
  const own = (book, c) => text[book]?.[c - 1]?.length ?? 0;
  const map = new Map();
  const used = [];
  for (const s of sections) {
    const k = s.cols.findIndex((c) => /^English KJV/.test(c));
    if (k < 0 || !s.rows.length) continue;
    let best = -1, bestScore = -Infinity;
    s.cols.forEach((name, i) => {
      if (i === k && !s.cols.some((c, j) => j !== i)) return;
      const sc = score(text, s.tests[i]) + (prefer.test(name) ? 0.5 : 0);
      if (sc > bestScore) [best, bestScore] = [i, sc];
    });
    used.push(`${s.name}: ${s.cols[best]}`);
    for (const row of s.rows) {
      const eng = expand(row[1 + k], kjvCounts);
      const tgt = expand(row[1 + best], own);
      if (!eng.length) continue;
      eng.filter((e) => !e[3]).forEach(([b, c, v], i, engs) => {
        const key = `${b}.${c}.${v}`;
        let t;
        if (!tgt.length) t = [];
        else if (engs.length === tgt.length) t = [tgt[i]];
        else if (engs.length === 1) t = tgt;
        else if (tgt.length === 1) t = tgt;
        else t = [tgt[Math.min(tgt.length - 1, Math.floor((i * tgt.length) / engs.length))]];
        if (!map.has(key)) map.set(key, []);
        for (const x of t) {
          const id = (x[3] ? x : x.slice(0, 3)).join('.');
          if (!map.get(key).includes(id)) map.get(key).push(id);
        }
      });
    }
  }
  return { map, used };
}
