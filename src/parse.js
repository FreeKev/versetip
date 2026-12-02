// Bible reference parsing, after bwref (the BibleWorks 10 command-line parser) ported to JavaScript.
//
//   parse('jn 3:16')        one reference as typed (prefix book matching, like BibleWorks: 'phi 2' = Philippians)
//   scan(text)              every reference in running prose, with offsets, for tagging a page
//
// A passage is { book, chapter, verse, endChapter, endVerse }; `verse` null = the whole chapter (endVerse null too).
// References outside the KJV's versification (John 3:99, Jude 2:1) are rejected.
//
// Old printings are read too: roman chapters ('Heb. xi. 6', 'and ii. 14'), 'ver. 12' and 'chap. 2. 1' carrying a
// list on, and old book forms ('Pſal.', 'Matth.', 'Iohn').  scan(text, { old: true }) also takes a comma or a space
// between chapter and verse ('Mat. 18, 17', 'Rom. 2 14. 15'), as seventeenth-century printers set them; that is
// off by default, since in modern prose 'Ps 1, 2' is two chapters.

import { BY_ID, ONE_CHAPTER, findBook, allAliases } from './books.js';
import { COUNTS } from './counts.js';

export function chapterCount(book) {
  return COUNTS[BY_ID.get(book).index].length;
}

export function verseCount(book, chapter) {
  return COUNTS[BY_ID.get(book).index][chapter - 1] ?? 0;
}

function valid(p) {
  const n = chapterCount(p.book);
  if (p.chapter < 1 || p.chapter > n || p.endChapter < p.chapter || p.endChapter > n) return false;
  if (p.verse == null) return p.endVerse == null;
  if (p.verse < 1 || p.verse > verseCount(p.book, p.chapter)) return false;
  if (p.endVerse < 1 || p.endVerse > verseCount(p.book, p.endChapter)) return false;
  return p.endChapter > p.chapter || p.endVerse >= p.verse;
}

/** Build a passage from numbers; `ch` alone is a chapter, `ch, v` a verse; `eCh`/`eV` the end of a range.
 * One-chapter books read a bare number as the verse (Jude 3).  Reversed verse ranges are swapped (bwref). */
export function passage(book, ch, v = null, eCh = null, eV = null) {
  if (ONE_CHAPTER.has(book) && v == null) [ch, v, eCh, eV] = [1, ch, eCh == null ? null : 1, eCh];
  let p;
  if (v == null) p = { book, chapter: ch, verse: null, endChapter: eCh ?? ch, endVerse: null };
  else p = { book, chapter: ch, verse: v, endChapter: eCh ?? ch, endVerse: eV ?? (eCh == null ? v : null) };
  if (p.verse != null && p.endVerse == null) return null;          // Rom 1:3-2:  ambiguous chapter end
  if (p.verse != null && p.endChapter === p.chapter && p.endVerse < p.verse) {
    [p.verse, p.endVerse] = [p.endVerse, p.verse];
  }
  return valid(p) ? p : null;
}

const RANGE = String.raw`(\d{1,3})(?:\s?[:.]\s?(\d{1,3})[a-c]?)?(?:\s?[-–—]\s?(?:(\d{1,3})\s?[:.]\s?)?(\d{1,3})[a-c]?)?`;

// A lone 1, 2 or 3 before a numbered book's name and a number starts the next reference ('Ier. 23, 6. 1 Cor. 1. 30'), so it is
// not taken as a verse.
const NOT_BOOK = String.raw`(?!(?<=\D[1-3])\.?\s(?:Sam|Sa|Kings|Kin|Kgs|Ki|Chron|Chr|Cor|Corinth|Thess?|The[sſ]+|Tim|Ti|Pet|Pe|Ioh|Iohn|Joh|John|Jo)\b\.?\s?(?:\d|[ivxlc]+\.))`;

// The scanner's range also takes a roman chapter before a period ('xi. 6', 'xi.'); `old` adds ', ' and ' ' as the
// chapter-verse separator.
function scanRange(old) {
  const sep = old ? String.raw`(?:\s?[:.,]\s?|\s)` : String.raw`\s?[:.]\s?`;
  return String.raw`(\d{1,3}|[ivxlc]{1,7}(?=\.|$))(?:${sep}(\d{1,3})${NOT_BOOK}[a-c]?)?(?:\s?[-–—]\s?(?:(\d{1,3})\s?[:.]\s?)?(\d{1,3})${NOT_BOOK}[a-c]?)?`;
}

const ROMAN = { i: 1, v: 5, x: 10, l: 50, c: 100 };

// '23' -> 23, 'xxvi' -> 26
function num(s) {
  if (/^\d/.test(s)) return +s;
  let n = 0, prev = 0;
  for (const ch of [...s.toLowerCase()].reverse()) {
    const v = ROMAN[ch];
    if (v < prev) n -= v;
    else { n += v; prev = v; }
  }
  return n;
}

/** One reference as typed on a command line: 'Rom 8:28', 'rom 8 28', '1 jn 1:9', 'Ps 23', 'Gen 1:1-2:3'. */
export function parse(text) {
  text = String(text ?? '').trim().replace(/\s+/g, ' ');
  const m = text.match(/^((?:[1-3]|i{1,3}|first|second|third|1st|2nd|3rd)?\s?[a-z][a-z. ]*?)\.?\s?(\d.*)$/i);
  if (!m) return null;
  const book = findBook(m[1]);
  if (!book) return null;
  const rest = m[2].replace(/^(\d+) (\d+)/, '$1:$2');                // 'rom 8 28'
  const r = rest.match(new RegExp(`^${RANGE}$`));
  if (!r) return null;
  const n = (i) => (r[i] == null ? null : +r[i]);
  // '1-3' after a chapter is a chapter range; after ch:v it is a verse range.
  if (n(2) == null) return n(4) == null ? passage(book, n(1)) : n(3) == null ? passage(book, n(1), null, n(4)) : null;
  return passage(book, n(1), n(2), n(3) ?? (n(4) == null ? null : n(1)), n(4));
}

// --- scanning prose ------------------------------------------------------------------------------------------
// A book name is recognized only if it starts with a capital (or a number prefix), so 'is 5' and 'am 3' in prose
// aren't Isaiah and Amos; two-letter abbreviations also need a verse ('Is 5:3', not 'Is 5').

// Two-letter abbreviations that are rarely English words, so 'Ps 23' and 'Jn 3' are tagged without a verse.
const SAFE_SHORT = new Set(['ps', 'mt', 'mk', 'lk', 'jn', 'dt', 'gn', 'sa', 'ki', 'ch', 'co', 'th', 'ti', 'pe', 'jo']);
const NUM_PREFIX = String.raw`(?:[1-3]|I{1,3}|First|Second|Third|1st|2nd|3rd)`;
const SCAN = {};

function scanner(old) {
  if (SCAN[old]) return SCAN[old];
  const names = new Set();
  for (const a of allAliases()) {
    const m = a.match(/^([1-3])?(.*)$/);
    names.add(m[2]);
  }
  // Multi-word names keep their spaces flexible: 'songofsolomon' -> 'Song\s+of\s+Solomon'.
  const multi = ['Song of Solomon', 'Song of Songs'];
  const pats = [...multi.map((n) => n.split(' ').map(esc).join(String.raw`\s+`)),
    ...[...names].filter((n) => !multi.some((x) => x.replace(/ /g, '').toLowerCase() === n)).map(esc)]
    .sort((a, b) => b.length - a.length)
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .map((p) => p.replace(/(?<!\\)s/g, '[sſ]'));
  const book = String.raw`(?:${NUM_PREFIX}\s?)?(?:${pats.join('|')})`;
  // The name's first letter must be a capital; later letters may be any case ('JOHN 3:16', 'John 3:16').
  // `more` continues a list: '; 6:23', ', and ii. 14', ' and 8:1', ', ver. 12' (a verse), ', chap. 2. 1' (a chapter).
  const range = scanRange(old);
  const list = old ? '[;,.]' : '[;,]';
  return (SCAN[old] = {
    range: new RegExp(`^${range}$`, 'iu'),
    main: new RegExp(String.raw`(?<![\wÀ-ɏ])(${book})(\.?)\s?(${range})(?![\w:.]\d|\w)`, 'giu'),
    more: new RegExp(String.raw`^(\s*(?:${list}\s*(?:and\s+|with\s+)?|\s+and\s+)((?:ver|vers|verse|v|chap|ch)\.?\s?)?)(${range})(?![\w:.]\d|\w)`, 'iu'),
  });
}

function esc(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Find references in prose: [{ index, length, text, passage }].  A list carries its book and chapter forward
 * (bwref `parse_list`): 'Rom 3:23; 6:23; 8:1-4, 28' gives four references, each with its own offsets. */
export function scan(text, { old = false } = {}) {
  const { main, more, range } = scanner(old);
  const out = [];
  main.lastIndex = 0;
  let m;
  while ((m = main.exec(text))) {
    const [all, name, , ref] = m;
    if (!/^[1-3A-Z]/.test(name)) continue;
    const book = findBook(name, true);
    if (!book) continue;
    const bare = name.replace(/^(?:[1-3]\s?|(?:I{1,3}|First|Second|Third|1st|2nd|3rd)\s+)/, '').toLowerCase();
    const r = ref.match(range);
    if (bare.length <= 2 && !SAFE_SHORT.has(bare) && r[2] == null && !ONE_CHAPTER.has(book)) continue;
    const first = fromMatch(book, r, null);
    if (!first) continue;
    out.push({ index: m.index, length: all.length, text: all, passage: first.p });
    let ctx = first, pos = m.index + all.length;
    for (;;) {
      const c = text.slice(pos).match(more);
      if (!c) break;
      // 'Matt 5:3-12, 1 Cor 13': the 1 starts the next book, not Matt 5:1.
      const after = text.slice(pos + c[0].length).match(/^\.?\s?([A-Za-zſ]+)/);
      if (/^[1-3]$/.test(c[3]) && after && findBook(c[3] + after[1], true)) break;
      const word = (c[2] || '').toLowerCase().replace(/[.\s]/g, '');
      const kind = !word ? null : word.startsWith('ch') ? 'chapter' : 'verse';
      if (kind === 'verse' && c[3].match(range)[2] != null) break;          // 'ver. 3:4' is not a verse
      const next = fromMatch(book, c[3].match(range), ctx, kind);
      if (!next) break;
      const at = pos + c[1].length - (c[2] || '').length;
      out.push({ index: at, length: pos + c[0].length - at, text: text.slice(at, pos + c[0].length), passage: next.p });
      ctx = next;
      pos += c[0].length;
    }
    main.lastIndex = pos;
  }
  return out;
}

// Turn range groups into a passage.  With `ctx` (the previous item of a list), a bare number is a verse after a
// verse reference and a chapter after a chapter reference; 'ch:v' starts a new chapter.  `kind` is what a 'ver.'
// or 'chap.' before the number made it.
function fromMatch(book, r, ctx, kind = null) {
  const n = (i) => (r[i] == null ? null : num(r[i]));
  let p;
  if (kind === 'chapter') {
    if (n(2) != null) p = passage(book, n(1), n(2), n(3) ?? (n(4) == null ? null : n(1)), n(4));
    else p = n(4) == null ? passage(book, n(1)) : passage(book, n(1), null, n(4));
  } else if (kind === 'verse') {
    const ch = ctx.p.endChapter;
    p = n(4) == null ? passage(book, ch, n(1)) : passage(book, ch, n(1), ch, n(4));
  } else if (n(2) != null) p = passage(book, n(1), n(2), n(3) ?? (n(4) == null ? null : n(1)), n(4));
  else if (ctx && ctx.verseLevel) {
    const ch = ctx.p.endChapter;
    p = n(4) == null ? passage(book, ch, n(1)) : n(3) == null ? passage(book, ch, n(1), ch, n(4)) : passage(book, ch, n(1), n(3), n(4));
  } else if (n(3) != null) return null;
  else p = n(4) == null ? passage(book, n(1)) : passage(book, n(1), null, n(4));
  return p && { p, verseLevel: p.verse != null };
}

/** 'John 3:16', 'Rom 8:1-4', 'Gen 1:1–2:3', 'Ps 23', 'Ps 1–3'. */
export function format(p, names = 'name') {
  const b = names === 'id' ? p.book : BY_ID.get(p.book).name;
  if (p.verse == null) return p.endChapter === p.chapter ? `${b} ${p.chapter}` : `${b} ${p.chapter}–${p.endChapter}`;
  const one = ONE_CHAPTER.has(p.book);
  const start = one ? `${p.verse}` : `${p.chapter}:${p.verse}`;
  if (p.endChapter === p.chapter && p.endVerse === p.verse) return `${b} ${start}`;
  if (p.endChapter === p.chapter) return `${b} ${start}–${p.endVerse}`;
  return `${b} ${start}–${p.endChapter}:${p.endVerse}`;
}
