// Spot checks of the built data: verses known to be numbered differently in the Hebrew, Septuagint and Vulgate.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const verse = (version, book, c, v) => JSON.parse(readFileSync(new URL(`../data/${version}/${book}/${c}.json`, import.meta.url)))[v - 1];
const label = (e) => (Array.isArray(e) ? e[1] : null);
const text = (e) => (Array.isArray(e) ? e[0] : e);

test('Hebrew numbering', () => {
  assert.equal(label(verse('wlc', 'Mal', 4, 1)), '3:19');
  assert.equal(label(verse('wlc', 'Ps', 51, 1)), '51:3');
  assert.equal(label(verse('wlc', 'Joel', 2, 28)), '3:1');
  assert.equal(label(verse('wlc', 'Gen', 1, 1)), null);
});

test('Septuagint numbering', () => {
  assert.equal(label(verse('lxx', 'Ps', 23, 1)), '22:1');
  assert.match(text(verse('lxx', 'Ps', 23, 1)), /Κύριος ποιμαίνει με/);
  assert.equal(label(verse('lxx', 'Ps', 51, 10)), '50:12');
  assert.equal(label(verse('lxx', 'Ps', 116, 10)), '115:1');
  assert.equal(label(verse('lxx', 'Mal', 4, 2)), '3:20');
  assert.equal(label(verse('lxx', 'Jer', 31, 31)), '38:31');
  assert.equal(label(verse('lxx', 'Jer', 49, 1)), '30:17');
  assert.match(text(verse('lxx', 'Jer', 49, 1)), /ἈΜΜΩΝ/);
  assert.equal(label(verse('lxx', 'Jer', 25, 15)), '32:15');
  assert.equal(label(verse('lxx', '1Kgs', 14, 1)), '12:24g');
  assert.equal(label(verse('lxx', 'Prov', 30, 5)), '24:22k');
  assert.equal(label(verse('lxx', 'Prov', 31, 1)), '24:54');
  assert.match(text(verse('lxx', 'Neh', 1, 1)), /Νεεμία/);
  assert.equal(verse('lxx', '1Sam', 17, 12), null);                // not in the Septuagint
});

test('Vulgate numbering', () => {
  assert.equal(label(verse('vul', 'Ps', 23, 1)), '22:1');
  assert.match(text(verse('vul', 'Ps', 51, 10)), /^Cor mundum crea in me/);
  assert.equal(label(verse('vul', 'Mal', 4, 2)), null);
  assert.equal(label(verse('vul', '2Cor', 13, 14)), '13:13');
  assert.match(text(verse('vul', 'John', 3, 16)), /^Sic enim Deus dilexit mundum/);
  assert.match(text(verse('vul', 'John', 11, 57)), /Dederant autem pontifices/);   // joined to 11:56
  assert.doesNotMatch(text(verse('vul', 'Gen', 3, 14)), /[[\]]/);
});
