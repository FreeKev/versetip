/*! VerseTip 1.2.1 | MIT | https://github.com/FreeKev/versetip */
(() => {
  // src/books.js
  var BOOKS = [
    ["Gen", "Genesis", "gen", "genesis", "gn", "ge"],
    ["Exod", "Exodus", "exo", "exod", "exodus", "ex"],
    ["Lev", "Leviticus", "lev", "leviticus", "lv", "le"],
    ["Num", "Numbers", "num", "numbers", "nm", "nu", "numb"],
    ["Deut", "Deuteronomy", "deu", "deut", "deuteronomy", "dt"],
    ["Josh", "Joshua", "jos", "josh", "joshua", "jsh", "iosh"],
    ["Judg", "Judges", "jdg", "judg", "judges", "jg", "jdgs", "iudg"],
    ["Ruth", "Ruth", "rut", "ruth", "ru", "rth"],
    ["1Sam", "1 Samuel", "1sa", "1sam", "1samuel", "1sm", "1s"],
    ["2Sam", "2 Samuel", "2sa", "2sam", "2samuel", "2sm", "2s"],
    ["1Kgs", "1 Kings", "1ki", "1kgs", "1kings", "1kg", "1kin"],
    ["2Kgs", "2 Kings", "2ki", "2kgs", "2kings", "2kg", "2kin"],
    ["1Chr", "1 Chronicles", "1ch", "1chr", "1chron", "1chronicles"],
    ["2Chr", "2 Chronicles", "2ch", "2chr", "2chron", "2chronicles"],
    ["Ezra", "Ezra", "ezr", "ezra"],
    ["Neh", "Nehemiah", "neh", "nehemiah", "ne"],
    ["Esth", "Esther", "est", "esth", "esther", "es"],
    ["Job", "Job", "job", "jb", "iob"],
    ["Ps", "Psalms", "psa", "psalm", "psalms", "ps", "pss", "pslm", "psm", "psal"],
    ["Prov", "Proverbs", "pro", "prov", "proverbs", "prv", "pr"],
    ["Eccl", "Ecclesiastes", "ecc", "eccl", "eccles", "ecclesiastes", "qoh", "qoheleth"],
    ["Song", "Song of Solomon", "sol", "song", "songofsolomon", "songofsongs", "sos", "ss", "cant", "canticles", "sng"],
    ["Isa", "Isaiah", "isa", "isaiah", "is", "isai", "esa", "esay", "esai", "esaias"],
    ["Jer", "Jeremiah", "jer", "jeremiah", "je", "jr", "ier", "ierem"],
    ["Lam", "Lamentations", "lam", "lamentations", "la"],
    ["Ezek", "Ezekiel", "eze", "ezek", "ezekiel", "ezk"],
    ["Dan", "Daniel", "dan", "daniel", "dn", "da"],
    ["Hos", "Hosea", "hos", "hosea", "ho"],
    ["Joel", "Joel", "joe", "joel", "jl", "ioel"],
    ["Amos", "Amos", "amo", "amos", "am"],
    ["Obad", "Obadiah", "oba", "obad", "obadiah", "ob"],
    ["Jonah", "Jonah", "jon", "jonah", "jnh", "ionah"],
    ["Mic", "Micah", "mic", "micah", "mi"],
    ["Nah", "Nahum", "nah", "nahum", "na"],
    ["Hab", "Habakkuk", "hab", "habakkuk", "hb"],
    ["Zeph", "Zephaniah", "zep", "zeph", "zephaniah", "zp"],
    ["Hag", "Haggai", "hag", "haggai", "hg"],
    ["Zech", "Zechariah", "zec", "zech", "zechariah", "zc"],
    ["Mal", "Malachi", "mal", "malachi", "ml"],
    ["Matt", "Matthew", "mat", "matt", "matthew", "mt", "matth"],
    ["Mark", "Mark", "mar", "mark", "mk", "mrk"],
    ["Luke", "Luke", "luk", "luke", "lk", "lu"],
    ["John", "John", "joh", "john", "jn", "jhn", "ioh", "iohn"],
    ["Acts", "Acts", "act", "acts", "ac"],
    ["Rom", "Romans", "rom", "romans", "ro", "rm"],
    ["1Cor", "1 Corinthians", "1co", "1cor", "1corinthians", "1corinth"],
    ["2Cor", "2 Corinthians", "2co", "2cor", "2corinthians", "2corinth"],
    ["Gal", "Galatians", "gal", "galatians", "ga"],
    ["Eph", "Ephesians", "eph", "ephes", "ephesians"],
    ["Phil", "Philippians", "phi", "phil", "philippians", "php", "pp"],
    ["Col", "Colossians", "col", "colossians"],
    ["1Thess", "1 Thessalonians", "1th", "1thess", "1thes", "1thessalonians"],
    ["2Thess", "2 Thessalonians", "2th", "2thess", "2thes", "2thessalonians"],
    ["1Tim", "1 Timothy", "1ti", "1tim", "1timothy"],
    ["2Tim", "2 Timothy", "2ti", "2tim", "2timothy"],
    ["Titus", "Titus", "tit", "titus"],
    ["Phlm", "Philemon", "phm", "phlm", "philem", "philemon", "pm"],
    ["Heb", "Hebrews", "heb", "hebrews"],
    ["Jas", "James", "jam", "jas", "james", "jm", "iam", "iames"],
    ["1Pet", "1 Peter", "1pe", "1pet", "1peter", "1pt"],
    ["2Pet", "2 Peter", "2pe", "2pet", "2peter", "2pt"],
    ["1John", "1 John", "1jo", "1john", "1jn", "1jhn", "1ioh", "1iohn"],
    ["2John", "2 John", "2jo", "2john", "2jn", "2jhn", "2ioh", "2iohn"],
    ["3John", "3 John", "3jo", "3john", "3jn", "3jhn", "3ioh", "3iohn"],
    ["Jude", "Jude", "jud", "jude", "jd", "iude"],
    ["Rev", "Revelation", "rev", "revelation", "revelations", "rv", "apoc", "apocalypse"]
  ];
  var OT_COUNT = 39;
  var ONE_CHAPTER = /* @__PURE__ */ new Set(["Obad", "Phlm", "2John", "3John", "Jude"]);
  var BY_ID = new Map(BOOKS.map(([id, name], i) => [id, { id, name, index: i, nt: i >= OT_COUNT }]));
  var NUM_WORDS = { i: "1", ii: "2", iii: "3", first: "1", second: "2", third: "3", "1st": "1", "2nd": "2", "3rd": "3" };
  function fold(s) {
    s = s.toLowerCase().replace(/ſ/g, "s").replace(/\./g, " ").trim();
    const m = s.match(/^(iii|ii|i|first|second|third|1st|2nd|3rd)\s+(?=\S)/);
    if (m) s = NUM_WORDS[m[1]] + s.slice(m[0].length);
    return s.replace(/\s+/g, "");
  }
  var EXACT = /* @__PURE__ */ new Map();
  for (const [id, , ...aliases] of BOOKS) for (const a of aliases) if (!EXACT.has(a)) EXACT.set(a, id);
  function findBook(name, exact = false) {
    const t = fold(name);
    if (!t) return null;
    if (EXACT.has(t)) return EXACT.get(t);
    if (exact || t.replace(/^\d/, "").length < 2) return null;
    for (const [id, , ...aliases] of BOOKS) if (aliases.some((a) => a.startsWith(t))) return id;
    return null;
  }
  function allAliases() {
    return [...EXACT.keys()].sort((a, b) => b.length - a.length);
  }

  // src/counts.js
  var COUNTS = [[31, 25, 24, 26, 32, 22, 24, 22, 29, 32, 32, 20, 18, 24, 21, 16, 27, 33, 38, 18, 34, 24, 20, 67, 34, 35, 46, 22, 35, 43, 55, 32, 20, 31, 29, 43, 36, 30, 23, 23, 57, 38, 34, 34, 28, 34, 31, 22, 33, 26], [22, 25, 22, 31, 23, 30, 25, 32, 35, 29, 10, 51, 22, 31, 27, 36, 16, 27, 25, 26, 36, 31, 33, 18, 40, 37, 21, 43, 46, 38, 18, 35, 23, 35, 35, 38, 29, 31, 43, 38], [17, 16, 17, 35, 19, 30, 38, 36, 24, 20, 47, 8, 59, 57, 33, 34, 16, 30, 37, 27, 24, 33, 44, 23, 55, 46, 34], [54, 34, 51, 49, 31, 27, 89, 26, 23, 36, 35, 16, 33, 45, 41, 50, 13, 32, 22, 29, 35, 41, 30, 25, 18, 65, 23, 31, 40, 16, 54, 42, 56, 29, 34, 13], [46, 37, 29, 49, 33, 25, 26, 20, 29, 22, 32, 32, 18, 29, 23, 22, 20, 22, 21, 20, 23, 30, 25, 22, 19, 19, 26, 68, 29, 20, 30, 52, 29, 12], [18, 24, 17, 24, 15, 27, 26, 35, 27, 43, 23, 24, 33, 15, 63, 10, 18, 28, 51, 9, 45, 34, 16, 33], [36, 23, 31, 24, 31, 40, 25, 35, 57, 18, 40, 15, 25, 20, 20, 31, 13, 31, 30, 48, 25], [22, 23, 18, 22], [28, 36, 21, 22, 12, 21, 17, 22, 27, 27, 15, 25, 23, 52, 35, 23, 58, 30, 24, 42, 15, 23, 29, 22, 44, 25, 12, 25, 11, 31, 13], [27, 32, 39, 12, 25, 23, 29, 18, 13, 19, 27, 31, 39, 33, 37, 23, 29, 33, 43, 26, 22, 51, 39, 25], [53, 46, 28, 34, 18, 38, 51, 66, 28, 29, 43, 33, 34, 31, 34, 34, 24, 46, 21, 43, 29, 53], [18, 25, 27, 44, 27, 33, 20, 29, 37, 36, 21, 21, 25, 29, 38, 20, 41, 37, 37, 21, 26, 20, 37, 20, 30], [54, 55, 24, 43, 26, 81, 40, 40, 44, 14, 47, 40, 14, 17, 29, 43, 27, 17, 19, 8, 30, 19, 32, 31, 31, 32, 34, 21, 30], [17, 18, 17, 22, 14, 42, 22, 18, 31, 19, 23, 16, 22, 15, 19, 14, 19, 34, 11, 37, 20, 12, 21, 27, 28, 23, 9, 27, 36, 27, 21, 33, 25, 33, 27, 23], [11, 70, 13, 24, 17, 22, 28, 36, 15, 44], [11, 20, 32, 23, 19, 19, 73, 18, 38, 39, 36, 47, 31], [22, 23, 15, 17, 14, 14, 10, 17, 32, 3], [22, 13, 26, 21, 27, 30, 21, 22, 35, 22, 20, 25, 28, 22, 35, 22, 16, 21, 29, 29, 34, 30, 17, 25, 6, 14, 23, 28, 25, 31, 40, 22, 33, 37, 16, 33, 24, 41, 30, 24, 34, 17], [6, 12, 8, 8, 12, 10, 17, 9, 20, 18, 7, 8, 6, 7, 5, 11, 15, 50, 14, 9, 13, 31, 6, 10, 22, 12, 14, 9, 11, 12, 24, 11, 22, 22, 28, 12, 40, 22, 13, 17, 13, 11, 5, 26, 17, 11, 9, 14, 20, 23, 19, 9, 6, 7, 23, 13, 11, 11, 17, 12, 8, 12, 11, 10, 13, 20, 7, 35, 36, 5, 24, 20, 28, 23, 10, 12, 20, 72, 13, 19, 16, 8, 18, 12, 13, 17, 7, 18, 52, 17, 16, 15, 5, 23, 11, 13, 12, 9, 9, 5, 8, 28, 22, 35, 45, 48, 43, 13, 31, 7, 10, 10, 9, 8, 18, 19, 2, 29, 176, 7, 8, 9, 4, 8, 5, 6, 5, 6, 8, 8, 3, 18, 3, 3, 21, 26, 9, 8, 24, 13, 10, 7, 12, 15, 21, 10, 20, 14, 9, 6], [33, 22, 35, 27, 23, 35, 27, 36, 18, 32, 31, 28, 25, 35, 33, 33, 28, 24, 29, 30, 31, 29, 35, 34, 28, 28, 27, 28, 27, 33, 31], [18, 26, 22, 16, 20, 12, 29, 17, 18, 20, 10, 14], [17, 17, 11, 16, 16, 13, 13, 14], [31, 22, 26, 6, 30, 13, 25, 22, 21, 34, 16, 6, 22, 32, 9, 14, 14, 7, 25, 6, 17, 25, 18, 23, 12, 21, 13, 29, 24, 33, 9, 20, 24, 17, 10, 22, 38, 22, 8, 31, 29, 25, 28, 28, 25, 13, 15, 22, 26, 11, 23, 15, 12, 17, 13, 12, 21, 14, 21, 22, 11, 12, 19, 12, 25, 24], [19, 37, 25, 31, 31, 30, 34, 22, 26, 25, 23, 17, 27, 22, 21, 21, 27, 23, 15, 18, 14, 30, 40, 10, 38, 24, 22, 17, 32, 24, 40, 44, 26, 22, 19, 32, 21, 28, 18, 16, 18, 22, 13, 30, 5, 28, 7, 47, 39, 46, 64, 34], [22, 22, 66, 22, 22], [28, 10, 27, 17, 17, 14, 27, 18, 11, 22, 25, 28, 23, 23, 8, 63, 24, 32, 14, 49, 32, 31, 49, 27, 17, 21, 36, 26, 21, 26, 18, 32, 33, 31, 15, 38, 28, 23, 29, 49, 26, 20, 27, 31, 25, 24, 23, 35], [21, 49, 30, 37, 31, 28, 28, 27, 27, 21, 45, 13], [11, 23, 5, 19, 15, 11, 16, 14, 17, 15, 12, 14, 16, 9], [20, 32, 21], [15, 16, 15, 13, 27, 14, 17, 14, 15], [21], [17, 10, 10, 11], [16, 13, 12, 13, 15, 16, 20], [15, 13, 19], [17, 20, 19], [18, 15, 20], [15, 23], [21, 13, 10, 14, 11, 15, 14, 23, 17, 12, 17, 14, 9, 21], [14, 17, 18, 6], [25, 23, 17, 25, 48, 34, 29, 34, 38, 42, 30, 50, 58, 36, 39, 28, 27, 35, 30, 34, 46, 46, 39, 51, 46, 75, 66, 20], [45, 28, 35, 41, 43, 56, 37, 38, 50, 52, 33, 44, 37, 72, 47, 20], [80, 52, 38, 44, 39, 49, 50, 56, 62, 42, 54, 59, 35, 35, 32, 31, 37, 43, 48, 47, 38, 71, 56, 53], [51, 25, 36, 54, 47, 71, 53, 59, 41, 42, 57, 50, 38, 31, 27, 33, 26, 40, 42, 31, 25], [26, 47, 26, 37, 42, 15, 60, 40, 43, 48, 30, 25, 52, 28, 41, 40, 34, 28, 41, 38, 40, 30, 35, 27, 27, 32, 44, 31], [32, 29, 31, 25, 21, 23, 25, 39, 33, 21, 36, 21, 14, 23, 33, 27], [31, 16, 23, 21, 13, 20, 40, 13, 27, 33, 34, 31, 13, 40, 58, 24], [24, 17, 18, 18, 21, 18, 16, 24, 15, 18, 33, 21, 14], [24, 21, 29, 31, 26, 18], [23, 22, 21, 32, 33, 24], [30, 30, 21, 23], [29, 23, 25, 18], [10, 20, 13, 18, 28], [12, 17, 18], [20, 15, 16, 16, 25, 21], [18, 26, 17, 22], [16, 15, 15], [25], [14, 18, 19, 16, 14, 20, 28, 13, 28, 39, 40, 29, 25], [27, 26, 18, 17, 20], [25, 25, 22, 19, 14], [21, 22, 18], [10, 29, 24, 21, 21], [13], [14], [25], [20, 29, 22, 11, 14, 17, 17, 13, 21, 11, 19, 17, 18, 20, 8, 21, 18, 24, 21, 15, 27, 21]];

  // src/parse.js
  function chapterCount(book) {
    return COUNTS[BY_ID.get(book).index].length;
  }
  function verseCount(book, chapter2) {
    return COUNTS[BY_ID.get(book).index][chapter2 - 1] ?? 0;
  }
  function valid(p) {
    const n = chapterCount(p.book);
    if (p.chapter < 1 || p.chapter > n || p.endChapter < p.chapter || p.endChapter > n) return false;
    if (p.verse == null) return p.endVerse == null;
    if (p.verse < 1 || p.verse > verseCount(p.book, p.chapter)) return false;
    if (p.endVerse < 1 || p.endVerse > verseCount(p.book, p.endChapter)) return false;
    return p.endChapter > p.chapter || p.endVerse >= p.verse;
  }
  function passage(book, ch, v = null, eCh = null, eV = null) {
    if (ONE_CHAPTER.has(book) && v == null) [ch, v, eCh, eV] = [1, ch, eCh == null ? null : 1, eCh];
    let p;
    if (v == null) p = { book, chapter: ch, verse: null, endChapter: eCh ?? ch, endVerse: null };
    else p = { book, chapter: ch, verse: v, endChapter: eCh ?? ch, endVerse: eV ?? (eCh == null ? v : null) };
    if (p.verse != null && p.endVerse == null) return null;
    if (p.verse != null && p.endChapter === p.chapter && p.endVerse < p.verse) {
      [p.verse, p.endVerse] = [p.endVerse, p.verse];
    }
    return valid(p) ? p : null;
  }
  var RANGE = String.raw`(\d{1,3})(?:\s?[:.]\s?(\d{1,3})[a-c]?)?(?:\s?[-–—]\s?(?:(\d{1,3})\s?[:.]\s?)?(\d{1,3})[a-c]?)?`;
  var NOT_BOOK = String.raw`(?!(?<=\D[1-3])\.?\s(?:Sam|Sa|Kings|Kin|Kgs|Ki|Chron|Chr|Cor|Corinth|Thess?|The[sſ]+|Tim|Ti|Pet|Pe|Ioh|Iohn|Joh|John|Jo)\b\.?\s?(?:\d|[ivxlc]+\.))`;
  function scanRange(old) {
    const sep = old ? String.raw`(?:\s?[:.,]\s?|\s)` : String.raw`\s?[:.]\s?`;
    return String.raw`(\d{1,3}|[ivxlc]{1,7}(?=\.|$))(?:${sep}(\d{1,3})${NOT_BOOK}[a-c]?)?(?:\s?[-–—]\s?(?:(\d{1,3})\s?[:.]\s?)?(\d{1,3})${NOT_BOOK}[a-c]?)?`;
  }
  var ROMAN = { i: 1, v: 5, x: 10, l: 50, c: 100 };
  function num(s) {
    if (/^\d/.test(s)) return +s;
    let n = 0, prev = 0;
    for (const ch of [...s.toLowerCase()].reverse()) {
      const v = ROMAN[ch];
      if (v < prev) n -= v;
      else {
        n += v;
        prev = v;
      }
    }
    return n;
  }
  function parse(text) {
    text = String(text ?? "").trim().replace(/\s+/g, " ");
    const m = text.match(/^((?:[1-3]|i{1,3}|first|second|third|1st|2nd|3rd)?\s?[a-z][a-z. ]*?)\.?\s?(\d.*)$/i);
    if (!m) return null;
    const book = findBook(m[1]);
    if (!book) return null;
    const rest = m[2].replace(/^(\d+) (\d+)/, "$1:$2");
    const r = rest.match(new RegExp(`^${RANGE}$`));
    if (!r) return null;
    const n = (i) => r[i] == null ? null : +r[i];
    if (n(2) == null) return n(4) == null ? passage(book, n(1)) : n(3) == null ? passage(book, n(1), null, n(4)) : null;
    return passage(book, n(1), n(2), n(3) ?? (n(4) == null ? null : n(1)), n(4));
  }
  var SAFE_SHORT = /* @__PURE__ */ new Set(["ps", "mt", "mk", "lk", "jn", "dt", "gn", "sa", "ki", "ch", "co", "th", "ti", "pe", "jo"]);
  var NUM_PREFIX = String.raw`(?:[1-3]|I{1,3}|First|Second|Third|1st|2nd|3rd)`;
  var SCAN = {};
  function scanner(old) {
    if (SCAN[old]) return SCAN[old];
    const names = /* @__PURE__ */ new Set();
    for (const a of allAliases()) {
      const m = a.match(/^([1-3])?(.*)$/);
      names.add(m[2]);
    }
    const multi = ["Song of Solomon", "Song of Songs"];
    const pats = [
      ...multi.map((n) => n.split(" ").map(esc).join(String.raw`\s+`)),
      ...[...names].filter((n) => !multi.some((x) => x.replace(/ /g, "").toLowerCase() === n)).map(esc)
    ].sort((a, b) => b.length - a.length).map((p) => p[0].toUpperCase() + p.slice(1)).map((p) => p.replace(/(?<!\\)s/g, "[s\u017F]"));
    const book = String.raw`(?:${NUM_PREFIX}\s?)?(?:${pats.join("|")})`;
    const range = scanRange(old);
    const list = old ? "[;,.]" : "[;,]";
    return SCAN[old] = {
      range: new RegExp(`^${range}$`, "iu"),
      main: new RegExp(String.raw`(?<![\wÀ-ɏ])(${book})(\.?)\s?(${range})(?![\w:.]\d|\w)`, "giu"),
      more: new RegExp(String.raw`^(\s*(?:${list}\s*(?:and\s+|with\s+)?|\s+and\s+)((?:ver|vers|verse|v|chap|ch)\.?\s?)?)(${range})(?![\w:.]\d|\w)`, "iu")
    };
  }
  function esc(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  function scan(text, { old = false } = {}) {
    const { main, more, range } = scanner(old);
    const out = [];
    main.lastIndex = 0;
    let m;
    while (m = main.exec(text)) {
      const [all, name, , ref] = m;
      if (!/^[1-3A-Z]/.test(name)) continue;
      const book = findBook(name, true);
      if (!book) continue;
      const bare = name.replace(/^(?:[1-3]\s?|(?:I{1,3}|First|Second|Third|1st|2nd|3rd)\s+)/, "").toLowerCase();
      const r = ref.match(range);
      if (bare.length <= 2 && !SAFE_SHORT.has(bare) && r[2] == null && !ONE_CHAPTER.has(book)) continue;
      const first = fromMatch(book, r, null);
      if (!first) continue;
      out.push({ index: m.index, length: all.length, text: all, passage: first.p });
      let ctx = first, pos = m.index + all.length;
      for (; ; ) {
        const c = text.slice(pos).match(more);
        if (!c) break;
        const after = text.slice(pos + c[0].length).match(/^\.?\s?([A-Za-zſ]+)/);
        if (/^[1-3]$/.test(c[3]) && after && findBook(c[3] + after[1], true)) break;
        const word = (c[2] || "").toLowerCase().replace(/[.\s]/g, "");
        const kind = !word ? null : word.startsWith("ch") ? "chapter" : "verse";
        if (kind === "verse" && c[3].match(range)[2] != null) break;
        const next = fromMatch(book, c[3].match(range), ctx, kind);
        if (!next) break;
        const at = pos + c[1].length - (c[2] || "").length;
        out.push({ index: at, length: pos + c[0].length - at, text: text.slice(at, pos + c[0].length), passage: next.p });
        ctx = next;
        pos += c[0].length;
      }
      main.lastIndex = pos;
    }
    return out;
  }
  function fromMatch(book, r, ctx, kind = null) {
    const n = (i) => r[i] == null ? null : num(r[i]);
    let p;
    if (kind === "chapter") {
      if (n(2) != null) p = passage(book, n(1), n(2), n(3) ?? (n(4) == null ? null : n(1)), n(4));
      else p = n(4) == null ? passage(book, n(1)) : passage(book, n(1), null, n(4));
    } else if (kind === "verse") {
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
  function format(p, names = "name") {
    const b = names === "id" ? p.book : BY_ID.get(p.book).name;
    if (p.verse == null) return p.endChapter === p.chapter ? `${b} ${p.chapter}` : `${b} ${p.chapter}\u2013${p.endChapter}`;
    const one = ONE_CHAPTER.has(p.book);
    const start2 = one ? `${p.verse}` : `${p.chapter}:${p.verse}`;
    if (p.endChapter === p.chapter && p.endVerse === p.verse) return `${b} ${start2}`;
    if (p.endChapter === p.chapter) return `${b} ${start2}\u2013${p.endVerse}`;
    return `${b} ${start2}\u2013${p.endChapter}:${p.endVerse}`;
  }

  // src/index.js
  var VERSION = "1.2.1";
  var SCRIPT = document.currentScript;
  var DEFAULTS = {
    version: "kjv",
    original: "toggle",
    // 'toggle' (tabs), 'show' (every text at once), 'off' (KJV only)
    texts: "original,lxx,vulgate",
    // tabs after KJV: original (Greek/Hebrew), lxx (OT only), vulgate
    greek: "tr",
    // 'tr' Scrivener 1894 | 'byz' Robinson-Pierpont 2018
    hebrew: "points",
    // 'points' vowels only | 'full' with cantillation | 'consonants'
    link: "stepbible",
    // 'stepbible' | 'biblegateway' | 'none' | a URL template with {ref} {book} {chapter} {verse} {osis}
    target: "_blank",
    root: "body",
    ignore: "",
    // extra CSS selector whose contents are never tagged
    old: "",
    // CSS selector of old printings, read with 'Mat. 18, 17' = 18:17 (or true for the whole page)
    observe: false,
    // tag content added to the page later
    theme: "auto",
    // 'auto' | 'light' | 'dark'
    maxVerses: 10,
    fonts: true,
    // load Noto Serif Hebrew/Greek from Google Fonts when the original is first shown
    dataUrl: null,
    // default: ../data/ next to this script (jsDelivr or self-hosted)
    auto: true,
    // tag the page on load
    credit: true
    // 'VerseTip by HolyCulture' line on the card
  };
  var SKIP = 'a, script, style, textarea, input, select, option, button, code, pre, kbd, samp, noscript, svg, math, iframe, [contenteditable=""], [contenteditable="true"], .versetip-ignore, [data-versetip-ignore], .versetip';
  var LINKS = {
    stepbible: "https://www.stepbible.org/?q=version=KJV|reference={osis}",
    biblegateway: "https://www.biblegateway.com/passage/?search={ref}&version=KJV"
  };
  var LABELS = {
    kjv: "King James Version",
    tr: "Greek: Textus Receptus (Scrivener 1894)",
    byz: "Greek: Byzantine (Robinson-Pierpont)",
    wlc: "Hebrew: Westminster Leningrad Codex",
    lxx: "Septuagint (Brenton)",
    vul: "Vulgate (Clementine)"
  };
  var NUMBERING = { wlc: "Hebrew", lxx: "Septuagint", vul: "Vulgate" };
  var LANG = { kjv: "en", tr: "grc", byz: "grc", lxx: "grc", wlc: "he", vul: "la" };
  function readConfig() {
    const cfg2 = { ...DEFAULTS, ...window.VerseTipConfig || {} };
    const ds = SCRIPT ? SCRIPT.dataset : {};
    for (const k of Object.keys(DEFAULTS)) {
      if (ds[k] == null) continue;
      const v = ds[k];
      cfg2[k] = typeof DEFAULTS[k] === "boolean" ? v !== "false" : typeof DEFAULTS[k] === "number" ? +v : v;
    }
    if (!cfg2.dataUrl) cfg2.dataUrl = SCRIPT && SCRIPT.src ? new URL("../data/", SCRIPT.src).href : "data/";
    if (!cfg2.dataUrl.endsWith("/")) cfg2.dataUrl += "/";
    return cfg2;
  }
  var cfg = readConfig();
  var cache = /* @__PURE__ */ new Map();
  function chapter(version, book, ch) {
    const key = `${version}/${book}/${ch}`;
    if (!cache.has(key)) {
      cache.set(key, fetch(`${cfg.dataUrl}${key}.json`).then((r) => r.ok ? r.json() : []).catch(() => {
        cache.delete(key);
        return [];
      }));
    }
    return cache.get(key);
  }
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
        if (out.length && out.at(-1).text === text) continue;
        out.push({ chapter: ch, verse: v, text, label });
      }
      if (more) break;
    }
    return { list: out, more };
  }
  function hebrew(s) {
    if (cfg.hebrew === "full") return s;
    s = s.replace(/[֑-ֽ֯]/g, "");
    return cfg.hebrew === "consonants" ? s.replace(/[ְ-ׇּׁׂ]/g, "") : s;
  }
  function href(p) {
    const t = LINKS[cfg.link] ?? cfg.link;
    if (!t || t === "none") return null;
    const ref = format(p);
    return t.replace(/\{ref\}/g, encodeURIComponent(ref)).replace(/\{osis\}/g, encodeURIComponent(osis(p))).replace(/\{book\}/g, encodeURIComponent(BY_ID.get(p.book).name)).replace(/\{chapter\}/g, p.chapter).replace(/\{verse\}/g, p.verse ?? 1);
  }
  function osis(p) {
    const s = p.verse == null ? `${p.book}.${p.chapter}` : `${p.book}.${p.chapter}.${p.verse}`;
    if (p.verse == null) return p.endChapter === p.chapter ? s : `${s}-${p.book}.${p.endChapter}`;
    return p.endChapter === p.chapter && p.endVerse === p.verse ? s : `${s}-${p.book}.${p.endChapter}.${p.endVerse}`;
  }
  function makeRef(text, p) {
    const url = href(p);
    const el2 = document.createElement(url ? "a" : "span");
    el2.className = "versetip";
    el2.textContent = text;
    el2.dataset.osis = osis(p);
    if (url) {
      el2.href = url;
      if (cfg.target) {
        el2.target = cfg.target;
        el2.rel = "noopener";
      }
    } else el2.tabIndex = 0;
    refs.set(el2, p);
    return el2;
  }
  var refs = /* @__PURE__ */ new WeakMap();
  function skipped(node) {
    const el2 = node.parentElement;
    return !el2 || el2.closest(SKIP) || cfg.ignore && el2.closest(cfg.ignore);
  }
  function oldText(t) {
    if (cfg.old === true || cfg.old === "true") return true;
    const el2 = t.parentElement;
    return !!el2 && !!el2.closest(cfg.old ? `[data-versetip-old], ${cfg.old}` : "[data-versetip-old]");
  }
  function tag(root) {
    root = root || document.querySelector(cfg.root) || document.body;
    if (!root) return 0;
    let n = 0;
    for (const el2 of root.querySelectorAll("[data-versetip]")) {
      const p = parse(el2.dataset.versetip);
      if (p && !refs.has(el2)) {
        refs.set(el2, p);
        el2.classList.add("versetip");
        if (!el2.matches("a, button, [tabindex]")) el2.tabIndex = 0;
        n++;
      }
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (t) => /\d/.test(t.data) && !skipped(t) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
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
  var CSS = `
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
  var host;
  var box;
  var current = null;
  var showTimer = 0;
  var hideTimer = 0;
  var tab = "kjv";
  var touchOpen = null;
  var fontsLoaded = false;
  function ensureBox() {
    if (box) return box;
    host = document.createElement("versetip-tooltip");
    const root = host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = CSS;
    box = document.createElement("div");
    box.className = `vt ${cfg.theme}`;
    box.setAttribute("role", "tooltip");
    box.id = "versetip-tooltip";
    box.hidden = true;
    root.append(style, box);
    document.body.append(host);
    box.addEventListener("mouseenter", () => clearTimeout(hideTimer));
    box.addEventListener("mouseleave", () => hideSoon());
    return box;
  }
  function textsFor(p) {
    const nt = BY_ID.get(p.book).nt;
    const out = [["kjv", "KJV"]];
    if (cfg.original === "off") return out;
    for (const t of String(cfg.texts).split(/[\s,]+/)) {
      if (t === "original") out.push(nt ? [cfg.greek, "Greek"] : ["wlc", "Hebrew"]);
      else if (t === "lxx" && !nt) out.push(["lxx", "LXX"]);
      else if (t === "vulgate" || t === "vul") out.push(["vul", "Vulgate"]);
    }
    return out;
  }
  function loadFonts() {
    if (fontsLoaded || !cfg.fonts) return;
    fontsLoaded = true;
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Noto+Serif+Hebrew:wght@400;500&family=Noto+Serif:wght@400&display=swap";
    document.head.append(l);
  }
  function el(tag2, attrs = {}, ...kids) {
    const e = document.createElement(tag2);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") e.className = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    }
    e.append(...kids.filter((k) => k != null));
    return e;
  }
  async function section(version, p, heading) {
    const { list, more } = await verses(version, p, cfg.maxVerses);
    const cls = { wlc: "heb", tr: "grc", byz: "grc", lxx: "grc" }[version] ?? "";
    const sec = el("div", { class: "sec" }, heading ? el("h4", {}, LABELS[version]) : null);
    if (!list.length) {
      sec.append(el("p", { class: "msg" }, version === "kjv" ? "Could not load this passage." : "Not in this text."));
      return sec;
    }
    const multi = list.length > 1 || p.verse == null;
    const crossChapter = list.some((v) => v.chapter !== list[0].chapter);
    for (const v of list) {
      const num2 = crossChapter || v.verse === 1 && v.chapter !== p.chapter ? `${v.chapter}:${v.verse}` : `${v.verse}`;
      const text = version === "wlc" ? hebrew(v.text) : v.text;
      sec.append(el(
        "p",
        { class: cls, lang: LANG[version] },
        multi ? el("sup", {}, num2) : null,
        text
      ));
    }
    const moved = list.filter((v) => v.label);
    if (moved.length) {
      sec.append(el(
        "p",
        { class: "note" },
        `${NUMBERING[version]} numbering: ${moved[0].label}${moved.length > 1 ? " \u2026 " + moved.at(-1).label : ""}`
      ));
    }
    if (more) sec.append(el("p", { class: "more" }, "\u2026"));
    return sec;
  }
  async function render(target, p) {
    const b = ensureBox();
    const texts = textsFor(p);
    if (!texts.some(([v]) => v === tab)) tab = "kjv";
    const body = el("div", { class: "body" }, el("p", { class: "msg" }, "Loading\u2026"));
    const tabs = texts.length > 1 && cfg.original === "toggle" ? el("div", { class: "tabs", role: "tablist" }, ...texts.map(([v, label]) => el("button", { role: "tab", title: LABELS[v], "aria-selected": String(tab === v), onclick: (e) => {
      e.stopPropagation();
      tab = v;
      render(target, p);
    } }, label))) : null;
    const url = target.href || href(p);
    const shown = cfg.original === "show" ? texts.map(([v]) => v) : [tab];
    b.replaceChildren(
      el("header", {}, el("b", {}, format(p)), tabs),
      body,
      el(
        "footer",
        {},
        el("span", {}, shown.length > 1 ? "" : LABELS[tab]),
        url ? el(
          "a",
          { href: url, target: cfg.target || "_self", rel: "noopener" },
          cfg.link === "stepbible" ? "Open in STEP Bible \u203A" : "Read in context \u203A"
        ) : null
      ),
      cfg.credit ? el(
        "div",
        { class: "credit" },
        "VerseTip by ",
        el("a", { href: "https://www.holyculture.org/", target: "_blank", rel: "noopener" }, "HolyCulture")
      ) : null
    );
    if (shown.some((v) => v !== "kjv" && v !== "vul")) loadFonts();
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
    target.setAttribute("aria-describedby", "versetip-tooltip");
    render(target, refs.get(target));
    requestAnimationFrame(() => b.classList.add("on"));
  }
  function hide() {
    clearTimeout(showTimer);
    if (!box) return;
    box.classList.remove("on");
    box.hidden = true;
    if (current) current.removeAttribute("aria-describedby");
    current = touchOpen = null;
  }
  function hideSoon() {
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hide, 250);
  }
  function refFrom(e) {
    const t = e.target instanceof Element ? e.target.closest(".versetip") : null;
    return t && refs.has(t) ? t : null;
  }
  var lastPointer = "mouse";
  function listen() {
    document.addEventListener("pointerdown", (e) => {
      lastPointer = e.pointerType;
    }, true);
    document.addEventListener("mouseover", (e) => {
      const t = refFrom(e);
      if (!t || lastPointer === "touch") return;
      clearTimeout(hideTimer);
      clearTimeout(showTimer);
      showTimer = setTimeout(() => show(t), current ? 0 : 150);
    });
    document.addEventListener("mouseout", (e) => {
      const t = refFrom(e);
      if (t && !t.contains(e.relatedTarget)) hideSoon();
    });
    document.addEventListener("focusin", (e) => {
      const t = refFrom(e);
      if (t) show(t);
    });
    document.addEventListener("focusout", (e) => {
      if (refFrom(e) && !(host && host.contains(e.relatedTarget))) hideSoon();
    });
    document.addEventListener("click", (e) => {
      const t = refFrom(e);
      if (t && lastPointer !== "mouse" && touchOpen !== t) {
        e.preventDefault();
        touchOpen = t;
        show(t);
      } else if (!t && box && !box.hidden && !(host && e.composedPath().includes(host))) hide();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") hide();
    });
    addEventListener("scroll", () => {
      if (current && !touchOpen) hide();
      else if (current) position(current);
    }, { passive: true });
    addEventListener("resize", () => current && position(current));
  }
  function observe() {
    let pending = /* @__PURE__ */ new Set(), queued = false;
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
          pending = /* @__PURE__ */ new Set();
          for (const r of roots) if (r.isConnected) tag(r);
        });
      }
    }).observe(document.querySelector(cfg.root) || document.body, { childList: true, subtree: true });
  }
  function hostStyle() {
    const s = document.createElement("style");
    s.textContent = ".versetip{text-decoration-style:dotted;text-underline-offset:.18em}span.versetip:focus-visible{outline:2px solid currentColor;outline-offset:2px}";
    document.head.append(s);
  }
  var started = false;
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
  window.VerseTip = { version: VERSION, start, tag, scan, parse, format, hide, get config() {
    return cfg;
  } };
  if (cfg.auto) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => start());
    else start();
  }
})();
