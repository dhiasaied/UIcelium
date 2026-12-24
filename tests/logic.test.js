import assert from 'node:assert/strict';
import { test } from 'node:test';
import { transformWithOxc } from 'vite';
import { ELEMENTS, KINDS, PALETTE, TAGS, allSpecimens, matches } from '../src/data/elements.js';
import { LABELS, snippet, toPage, toReact } from '../src/data/snippets.js';
import { contrast, inkOn } from '../src/lib/color.js';
import { columnsFor, fillerTiles, hyphae, slotPosition } from '../src/lib/layout.js';
import { freeBed, readNursery } from '../src/state/store.js';

test('each kind owns two neighbouring elements and every tag is known', () => {
  KINDS.forEach((k, i) => assert.deepEqual(ELEMENTS.filter((e) => e.kind === k.id).map((e) => ELEMENTS.indexOf(e)), [i * 2, i * 2 + 1]));
  const known = TAGS.map((t) => t.id);
  ELEMENTS.forEach((e) => e.tags.forEach((t) => assert.ok(known.includes(t))));
});

test('search needs every word and looks at name, fungus, kind and tags', () => {
  const find = (q) => ELEMENTS.filter((e) => matches(e, q)).map((e) => e.id);
  assert.equal(find('').length, 12);
  assert.deepEqual(find('elf'), ['cup-radio']);
  assert.deepEqual(find('Loaders'), ['fairy-ring', 'rising-stems']);
  assert.deepEqual(find('zzz'), []);
});

test('every snippet is complete, and its React version compiles', async () => {
  for (const e of ELEMENTS) {
    for (const color of PALETTE) {
      const s = snippet(e.id, { color: color.hex, round: 0.5, size: 1.1 });
      assert.ok(s.css.includes(color.hex), `${e.id} uses its colour`);
      assert.doesNotMatch(s.html + s.css, /undefined|NaN/);
      assert.equal(s.css.split('{').length, s.css.split('}').length);
    }
    assert.ok(LABELS[e.id]);
    const react = toReact(e.id, snippet(e.id, e.design));
    assert.doesNotMatch(react, /\bclass=|tabindex| checked/);
    await transformWithOxc(react, `${e.id}.jsx`);
  }
});

test('labels cannot inject markup', () => {
  const page = toPage(snippet('press-cap', ELEMENTS[0].design, '<img src=x onerror=alert(1)>'), '</title><script>');
  assert.doesNotMatch(page, /<img|<script/);
});

test('text on every palette colour reaches 4.5:1', () => {
  PALETTE.forEach((p) => assert.ok(contrast(p.hex, inkOn(p.hex)) >= 4.5, p.name));
});

test('layout keeps slots apart and fillers off the field', () => {
  for (const aspect of [0.46, 1.78]) {
    const cols = columnsFor(aspect);
    const key = (p) => p.map((v) => v.toFixed(2)).join();
    const slots = Array.from({ length: 16 }, (_, i) => key(slotPosition(i, cols)));
    assert.equal(new Set(slots).size, 16);
    fillerTiles(cols).forEach((p) => assert.ok(!slots.includes(key(p))));
  }
});

test('hyphae reach every element that shares a tag', () => {
  const all = allSpecimens([]);
  const edges = hyphae(all, 4);
  for (const tag of TAGS) {
    const members = all.filter((e) => e.tags.includes(tag.id)).map((e) => e.id);
    const mine = edges.filter((e) => e.tag === tag.id);
    assert.equal(mine.length, members.length - 1);
    members.forEach((m) => assert.ok(mine.some((e) => e.a === m || e.b === m)));
  }
});

test('saved nursery data is checked before use', () => {
  assert.deepEqual(readNursery('nope'), []);
  assert.deepEqual(readNursery('{"a":1}'), []);
  const [p, ...rest] = readNursery(JSON.stringify([
    { species: 'press-cap', bed: 1, name: 'x'.repeat(90), design: { color: 'red;}', round: 9, size: 40 } },
    { species: 'press-cap', bed: 1 }, { species: 'nope', bed: 2 }, { species: 'ink-cap', bed: 99 }, null,
  ]));
  assert.equal(rest.length, 0);
  assert.equal(p.name.length, 24);
  assert.deepEqual(p.design, { color: '#6d54f7', round: 1, size: 1.3 });
  assert.equal(freeBed([p]), 0);
});
