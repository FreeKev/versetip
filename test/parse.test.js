import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse, scan, format } from '../src/parse.js';
import { findBook } from '../src/books.js';

const f = (p) => (p ? format(p) : null);
const found = (text) => scan(text).map((m) => `${m.text} = ${format(m.passage)}`);

test('book names', () => {
  assert.equal(findBook('jn'), 'John');
  assert.equal(findBook('1 Jn'), '1John');
  assert.equal(findBook('I John'), '1John');
  assert.equal(findBook('First Corinthians'), '1Cor');
  assert.equal(findBook('Song of Songs'), 'Song');
  assert.equal(findBook('phi'), 'Phil');
  assert.equal(findBook('philem'), 'Phlm');
  assert.equal(findBook('Matt.'), 'Matt');
  assert.equal(findBook('hab'), 'Hab');
  assert.equal(findBook('x'), null);
});

test('parse: command-line forms', () => {
  assert.equal(f(parse('Rom 8:28')), 'Romans 8:28');
  assert.equal(f(parse('rom 8 28')), 'Romans 8:28');
  assert.equal(f(parse('Ro 8.28')), 'Romans 8:28');
  assert.equal(f(parse('1 jn 1:9')), '1 John 1:9');
  assert.equal(f(parse('Ps 23')), 'Psalms 23');
  assert.equal(f(parse('Ps 1-3')), 'Psalms 1–3');
  assert.equal(f(parse('Rom 1:1-4')), 'Romans 1:1–4');
  assert.equal(f(parse('Rom 1:30-2:3')), 'Romans 1:30–2:3');
  assert.equal(f(parse('Rom 1:3-2')), 'Romans 1:2–3');
  assert.equal(f(parse('Jude 3')), 'Jude 3');
  assert.equal(f(parse('Phlm 4-6')), 'Philemon 4–6');
  assert.equal(f(parse('Gen1:1')), 'Genesis 1:1');
  assert.equal(f(parse('Song of Solomon 2:1')), 'Song of Solomon 2:1');
});

test('parse: rejects what the KJV lacks', () => {
  assert.equal(parse('John 3:37'), null);
  assert.equal(parse('John 22'), null);
  assert.equal(parse('Jude 26'), null);
  assert.equal(parse('Hello 3:16'), null);
  assert.equal(parse(''), null);
});

test('scan: prose', () => {
  assert.deepEqual(found('For God so loved the world (John 3:16).'), ['John 3:16 = John 3:16']);
  assert.deepEqual(found('See Matt. 5:3-12 and 1 Cor. 13.'), ['Matt. 5:3-12 = Matthew 5:3–12', '1 Cor. 13 = 1 Corinthians 13']);
  assert.deepEqual(found('Read Ps 23 and II Tim 3:16.'), ['Ps 23 = Psalms 23', 'II Tim 3:16 = 2 Timothy 3:16']);
  assert.deepEqual(found('Song of Songs 2:1 and Rev 22:20–21'), ['Song of Songs 2:1 = Song of Solomon 2:1', 'Rev 22:20–21 = Revelation 22:20–21']);
});

test('scan: lists carry book and chapter forward', () => {
  assert.deepEqual(found('Rom 3:23; 6:23; 8:1-4, 28.'), [
    'Rom 3:23 = Romans 3:23', '6:23 = Romans 6:23', '8:1-4 = Romans 8:1–4', '28 = Romans 8:28']);
  assert.deepEqual(found('Matt 5:3-12, 1 Cor 13; 2 Tim 3:16'),
    ['Matt 5:3-12 = Matthew 5:3–12', '1 Cor 13 = 1 Corinthians 13', '2 Tim 3:16 = 2 Timothy 3:16']);
  assert.deepEqual(found('Ps 1, 2, 23'), ['Ps 1 = Psalms 1', '2 = Psalms 2', '23 = Psalms 23']);
});

test('scan: leaves ordinary words alone', () => {
  assert.deepEqual(found('This is 5 times what I am 3 years ago.'), []);
  assert.deepEqual(found('mark 2 people; job 3 is done'), []);
  assert.deepEqual(found('Is 5 bigger? Am 3?'), []);
  assert.deepEqual(found('Is 53:5 and Am 3:3'), ['Is 53:5 = Isaiah 53:5', 'Am 3:3 = Amos 3:3']);
  assert.deepEqual(found('John 3:99 or Johnson 3:16'), []);
  assert.deepEqual(found('version 1.2.3 of Acts 2:38'), ['Acts 2:38 = Acts 2:38']);
});

test('scan: offsets point at the text', () => {
  const text = 'Note: 1 Pet 2:9; 3:15.';
  for (const m of scan(text)) assert.equal(text.slice(m.index, m.index + m.length), m.text);
  assert.equal(scan(text).length, 2);
});
