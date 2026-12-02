# VerseTip

Hover a Bible reference on any web page to read the verse. VerseTip finds references like *John 3:16*,
*Rom 8:1-4, 28* or *1 Cor. 13* in your text, turns them into links, and shows the passage in a small card: King
James Version, with the Greek or Hebrew, the Septuagint and the Vulgate one click away.

Made by [HolyCulture](https://www.holyculture.org/).

- One script tag. No account, no API key, no server of your own.
- Public-domain texts: **KJV**; **Scrivener's 1894 Textus Receptus** or the **Robinson-Pierpont Byzantine** text
  for the New Testament; the **Westminster Leningrad Codex** for the Old; **Brenton's Septuagint** (Old Testament)
  and the **Clementine Vulgate** (both Testaments).
- Works with mouse, keyboard (focus a reference) and touch (tap to show, tap again to follow the link).
- Light and dark themes; the card lives in a shadow root, so your site's CSS and VerseTip's don't collide.

**Demo:** https://freekev.github.io/versetip/

## Add it to your site

Paste this before `</body>`, or in the `<head>`:

```html
<script src="https://cdn.jsdelivr.net/gh/FreeKev/versetip@1/dist/versetip.min.js" defer></script>
```

That's it. Verse text is fetched per chapter from the same CDN as the visitor hovers.

For WordPress, Squarespace and similar, add the line wherever the platform lets you put custom code in the site
footer or header.

## Options

Set options as `data-` attributes on the script tag:

```html
<script src="https://cdn.jsdelivr.net/gh/FreeKev/versetip@1/dist/versetip.min.js"
        data-original="show" data-greek="byz" data-link="none" defer></script>
```

or with a global set before the script loads:

```html
<script>window.VerseTipConfig = { original: 'show', root: 'article' };</script>
```

| Option | Default | Values |
| --- | --- | --- |
| `original` | `toggle` | `toggle`: a tab for each text. `show`: every text at once. `off`: KJV only |
| `texts` | `original,lxx,vulgate` | Which texts get tabs after KJV, in order: `original` (Greek or Hebrew), `lxx` (Old Testament only), `vulgate` |
| `greek` | `tr` | `tr`: Scrivener's Textus Receptus (1894, unaccented). `byz`: Robinson-Pierpont Byzantine (2018, accented) |
| `hebrew` | `points` | `points`: vowel points. `full`: with cantillation marks. `consonants`: unpointed |
| `link` | `stepbible` | Where a reference links: `stepbible` (STEP Bible, no ads), `biblegateway`, `none`, or a URL template using `{ref}`, `{book}`, `{chapter}`, `{verse}`, `{osis}` |
| `target` | `_blank` | Link target |
| `root` | `body` | CSS selector: tag references only inside this element |
| `ignore` | | CSS selector whose contents are never tagged |
| `old` | | CSS selector of old printings (or `true` for the whole page); see below |
| `observe` | `false` | `true` also tags content added to the page later (single-page apps, infinite scroll) |
| `theme` | `auto` | `auto` follows the visitor's system setting; `light`; `dark` |
| `max-verses` | `10` | Longest passage shown in full; longer ones end with "…" |
| `fonts` | `true` | Load Noto Serif Hebrew / Noto Serif from Google Fonts the first time Greek or Hebrew is shown |
| `auto` | `true` | `false`: don't tag on load; call `VerseTip.start()` yourself |
| `credit` | `true` | The "VerseTip by HolyCulture" line on the card |

Example link templates:

```html
data-link="https://www.blueletterbible.org/search/preSearch.cfm?Criteria={ref}&t=KJV"
data-link="https://www.stepbible.org/?q=version=ESV|reference={osis}"
```

### Leaving things alone

References inside links, code, `pre`, form fields and editable areas are skipped. To skip more,
add `class="versetip-ignore"` (or `data-versetip-ignore`) to an element, or pass `ignore`.

### Tagging by hand

To give any text a verse card, name the passage yourself:

```html
<span data-versetip="Ps 23:1">The LORD is my shepherd</span>
```

## What it recognizes

| Written | Read as |
| --- | --- |
| `John 3:16`, `Jn 3.16`, `JOHN 3:16` | John 3:16 |
| `Rom 8:1-4`, `Rom 8:1–4` | Romans 8:1–4 |
| `Isa 52:13–53:12` | across chapters |
| `Ps 23`, `Ps 1-3` | whole chapters |
| `Rom 3:23; 6:23; 8:1-4, 28` | four references; the book and chapter carry forward |
| `1 Cor. 13`, `I Cor 13`, `First Corinthians 13`, `1st Cor 13` | 1 Corinthians 13 |
| `Jude 3`, `Phlm 4-6` | verse numbers in one-chapter books |
| `Song of Songs 2:4`, `Song of Solomon 2:4` | Song of Solomon 2:4 |
| `Acts xxvi. 18`, `Heb. xi.`, `1 Thess. 1:6, and ii. 14` | roman chapters, as older books print them |
| `Matth. 18. 17, ver. 20`, `Eph. iv. 11, chap. v. 23` | *ver.* and *chap.* carry a list on |
| `Pſal. 19. 1`, `Iohn 3. 16`, `Esay 53. 5` | old book names and the long s |

### Seventeenth-century printings

Old printers also set chapter and verse apart with a comma or a space: `Mat. 18, 17`, `Rom. 2 14. 15`. In modern
prose `Ps 1, 2` means two chapters, so this reading is off unless you ask for it: mark the text with
`data-versetip-old` (or pass `old` a selector, or `true` for the whole page). `VerseTip.scan(text, { old: true })`
does the same from JavaScript.

A book name has to start with a capital letter, and two-letter abbreviations that are also English words (*Is*,
*Am*) need a verse (`Is 53:5`, not `Is 53`), so ordinary prose like "this is 5 times" is left alone. References that
don't exist in the KJV (John 3:99, Jude 2:1) are not tagged.

The parser is a JavaScript port of `bwref`, a reconstruction of the BibleWorks 10 reference parser.

## JavaScript API

```js
VerseTip.tag(element)          // tag references inside an element (e.g. after loading content); returns the count
VerseTip.scan('see Rom 8:28')  // [{ index, length, text, passage }]
VerseTip.parse('jn 3:16')      // { book: 'John', chapter: 3, verse: 16, endChapter: 3, endVerse: 16 }
VerseTip.format(passage)       // 'John 3:16'
VerseTip.hide()                // close the card
```

The parser also works in Node as an ES module: `import { parse, scan, format } from './src/parse.js'`.

## Self-hosting

Copy `dist/` and `data/` to your server side by side; the script looks for `../data/` relative to itself. To keep them
elsewhere, set `data-data-url="https://example.com/bible-data/"`.

## Texts and numbering

Every text is looked up by KJV chapter and verse. Where another text numbers the verse differently (Malachi 4 in
the Hebrew, Psalm 23 = Septuagint and Vulgate Psalm 22, Jeremiah 25-51 in the Septuagint), the card notes that
text's own number. The Septuagint lacks some verses the KJV has (1 Sam 17:12-31, Jer 33:14-26, ...); the card
says so instead of guessing. See [SOURCES.md](SOURCES.md) for sources, how the numbering is mapped, and every
adjustment.

## Development

```sh
npm install
npm test            # parser and data tests
npm run build       # dist/versetip.js and dist/versetip.min.js
npm run demo        # http://127.0.0.1:8642/
npm run data        # re-download the sources and rebuild data/ (and src/counts.js)
```

## License

Code: MIT. Bible texts: public domain. Verse mapping data: derived from STEPBible's TVTMS (CC BY 4.0). See
[SOURCES.md](SOURCES.md).
