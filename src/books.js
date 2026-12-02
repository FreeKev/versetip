// The 66 books of the Protestant canon in KJV order.
// [OSIS id, display name, ...aliases]; aliases are matched case-insensitively with spaces and periods removed,
// and a leading 1/2/3 also matches I/II/III, 1st/2nd/3rd and First/Second/Third.
// Names and aliases follow the extra book table in bwref (BibleWorks reference parsing) plus common SBL and
// Chicago abbreviations, and the old printers' forms (Psal., Matth., Iohn, Esay; long s folds to s).

export const BOOKS = [
  ['Gen', 'Genesis', 'gen', 'genesis', 'gn', 'ge'],
  ['Exod', 'Exodus', 'exo', 'exod', 'exodus', 'ex'],
  ['Lev', 'Leviticus', 'lev', 'leviticus', 'lv', 'le'],
  ['Num', 'Numbers', 'num', 'numbers', 'nm', 'nu', 'numb'],
  ['Deut', 'Deuteronomy', 'deu', 'deut', 'deuteronomy', 'dt'],
  ['Josh', 'Joshua', 'jos', 'josh', 'joshua', 'jsh', 'iosh'],
  ['Judg', 'Judges', 'jdg', 'judg', 'judges', 'jg', 'jdgs', 'iudg'],
  ['Ruth', 'Ruth', 'rut', 'ruth', 'ru', 'rth'],
  ['1Sam', '1 Samuel', '1sa', '1sam', '1samuel', '1sm', '1s'],
  ['2Sam', '2 Samuel', '2sa', '2sam', '2samuel', '2sm', '2s'],
  ['1Kgs', '1 Kings', '1ki', '1kgs', '1kings', '1kg', '1kin'],
  ['2Kgs', '2 Kings', '2ki', '2kgs', '2kings', '2kg', '2kin'],
  ['1Chr', '1 Chronicles', '1ch', '1chr', '1chron', '1chronicles'],
  ['2Chr', '2 Chronicles', '2ch', '2chr', '2chron', '2chronicles'],
  ['Ezra', 'Ezra', 'ezr', 'ezra'],
  ['Neh', 'Nehemiah', 'neh', 'nehemiah', 'ne'],
  ['Esth', 'Esther', 'est', 'esth', 'esther', 'es'],
  ['Job', 'Job', 'job', 'jb', 'iob'],
  ['Ps', 'Psalms', 'psa', 'psalm', 'psalms', 'ps', 'pss', 'pslm', 'psm', 'psal'],
  ['Prov', 'Proverbs', 'pro', 'prov', 'proverbs', 'prv', 'pr'],
  ['Eccl', 'Ecclesiastes', 'ecc', 'eccl', 'eccles', 'ecclesiastes', 'qoh', 'qoheleth'],
  ['Song', 'Song of Solomon', 'sol', 'song', 'songofsolomon', 'songofsongs', 'sos', 'ss', 'cant', 'canticles', 'sng'],
  ['Isa', 'Isaiah', 'isa', 'isaiah', 'is', 'isai', 'esa', 'esay', 'esai', 'esaias'],
  ['Jer', 'Jeremiah', 'jer', 'jeremiah', 'je', 'jr', 'ier', 'ierem'],
  ['Lam', 'Lamentations', 'lam', 'lamentations', 'la'],
  ['Ezek', 'Ezekiel', 'eze', 'ezek', 'ezekiel', 'ezk'],
  ['Dan', 'Daniel', 'dan', 'daniel', 'dn', 'da'],
  ['Hos', 'Hosea', 'hos', 'hosea', 'ho'],
  ['Joel', 'Joel', 'joe', 'joel', 'jl', 'ioel'],
  ['Amos', 'Amos', 'amo', 'amos', 'am'],
  ['Obad', 'Obadiah', 'oba', 'obad', 'obadiah', 'ob'],
  ['Jonah', 'Jonah', 'jon', 'jonah', 'jnh', 'ionah'],
  ['Mic', 'Micah', 'mic', 'micah', 'mi'],
  ['Nah', 'Nahum', 'nah', 'nahum', 'na'],
  ['Hab', 'Habakkuk', 'hab', 'habakkuk', 'hb'],
  ['Zeph', 'Zephaniah', 'zep', 'zeph', 'zephaniah', 'zp'],
  ['Hag', 'Haggai', 'hag', 'haggai', 'hg'],
  ['Zech', 'Zechariah', 'zec', 'zech', 'zechariah', 'zc'],
  ['Mal', 'Malachi', 'mal', 'malachi', 'ml'],
  ['Matt', 'Matthew', 'mat', 'matt', 'matthew', 'mt', 'matth'],
  ['Mark', 'Mark', 'mar', 'mark', 'mk', 'mrk'],
  ['Luke', 'Luke', 'luk', 'luke', 'lk', 'lu'],
  ['John', 'John', 'joh', 'john', 'jn', 'jhn', 'ioh', 'iohn'],
  ['Acts', 'Acts', 'act', 'acts', 'ac'],
  ['Rom', 'Romans', 'rom', 'romans', 'ro', 'rm'],
  ['1Cor', '1 Corinthians', '1co', '1cor', '1corinthians', '1corinth'],
  ['2Cor', '2 Corinthians', '2co', '2cor', '2corinthians', '2corinth'],
  ['Gal', 'Galatians', 'gal', 'galatians', 'ga'],
  ['Eph', 'Ephesians', 'eph', 'ephes', 'ephesians'],
  ['Phil', 'Philippians', 'phi', 'phil', 'philippians', 'php', 'pp'],
  ['Col', 'Colossians', 'col', 'colossians'],
  ['1Thess', '1 Thessalonians', '1th', '1thess', '1thes', '1thessalonians'],
  ['2Thess', '2 Thessalonians', '2th', '2thess', '2thes', '2thessalonians'],
  ['1Tim', '1 Timothy', '1ti', '1tim', '1timothy'],
  ['2Tim', '2 Timothy', '2ti', '2tim', '2timothy'],
  ['Titus', 'Titus', 'tit', 'titus'],
  ['Phlm', 'Philemon', 'phm', 'phlm', 'philem', 'philemon', 'pm'],
  ['Heb', 'Hebrews', 'heb', 'hebrews'],
  ['Jas', 'James', 'jam', 'jas', 'james', 'jm', 'iam', 'iames'],
  ['1Pet', '1 Peter', '1pe', '1pet', '1peter', '1pt'],
  ['2Pet', '2 Peter', '2pe', '2pet', '2peter', '2pt'],
  ['1John', '1 John', '1jo', '1john', '1jn', '1jhn', '1ioh', '1iohn'],
  ['2John', '2 John', '2jo', '2john', '2jn', '2jhn', '2ioh', '2iohn'],
  ['3John', '3 John', '3jo', '3john', '3jn', '3jhn', '3ioh', '3iohn'],
  ['Jude', 'Jude', 'jud', 'jude', 'jd', 'iude'],
  ['Rev', 'Revelation', 'rev', 'revelation', 'revelations', 'rv', 'apoc', 'apocalypse'],
];

export const OT_COUNT = 39;
export const ONE_CHAPTER = new Set(['Obad', 'Phlm', '2John', '3John', 'Jude']);

export const BY_ID = new Map(BOOKS.map(([id, name], i) => [id, { id, name, index: i, nt: i >= OT_COUNT }]));

const NUM_WORDS = { i: '1', ii: '2', iii: '3', first: '1', second: '2', third: '3', '1st': '1', '2nd': '2', '3rd': '3' };

/** Normalize a typed book name: 'I John' -> '1john', '1 Cor.' -> '1cor', 'Song of Songs' -> 'songofsongs'. */
export function fold(s) {
  s = s.toLowerCase().replace(/ſ/g, 's').replace(/\./g, ' ').trim();
  const m = s.match(/^(iii|ii|i|first|second|third|1st|2nd|3rd)\s+(?=\S)/);
  if (m) s = NUM_WORDS[m[1]] + s.slice(m[0].length);
  return s.replace(/\s+/g, '');
}

const EXACT = new Map();
for (const [id, , ...aliases] of BOOKS) for (const a of aliases) if (!EXACT.has(a)) EXACT.set(a, id);

/** Book name -> OSIS id, after bwref's `_xbook`: an exact alias first, then (unless `exact`) the first alias in
 * canonical order that starts with the typed text (at least 2 characters past any leading number). */
export function findBook(name, exact = false) {
  const t = fold(name);
  if (!t) return null;
  if (EXACT.has(t)) return EXACT.get(t);
  if (exact || t.replace(/^\d/, '').length < 2) return null;
  for (const [id, , ...aliases] of BOOKS) if (aliases.some((a) => a.startsWith(t))) return id;
  return null;
}

/** Every alias, longest first, for building the scanner's regular expression. */
export function allAliases() {
  return [...EXACT.keys()].sort((a, b) => b.length - a.length);
}
