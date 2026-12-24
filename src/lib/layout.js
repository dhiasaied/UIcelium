import { ELEMENTS, NURSERY_SIZE, TAGS } from '../data/elements.js';

/** Order of the page. Each section owns one stop of the scroll. */
export const SECTIONS = ['top', 'elements', 'network', 'kinds', 'grow', 'end'];

/** Distance between tile centres, and the tile's own width. */
export const STEP = 3.3;
export const TILE = 3.04;

/** Four columns on wide screens, two on tall ones. */
export const columnsFor = (aspect) => (aspect < 0.9 ? 2 : 4);

export const rowsFor = (cols) => Math.ceil((ELEMENTS.length + NURSERY_SIZE) / cols);

export function slotPosition(slot, cols) {
  const col = slot % cols;
  const row = Math.floor(slot / cols);
  return [(col - (cols - 1) / 2) * STEP, 0, -row * STEP];
}

/** Tiles around the field, so it seems to run on into the dark. */
export function fillerTiles(cols) {
  const rows = rowsFor(cols);
  const side = cols === 4 ? 4 : 3;
  const out = [];
  for (let r = -1; r < rows + 4; r++) {
    for (let c = -side; c < cols + side; c++) {
      if (r >= 0 && r < rows && c >= 0 && c < cols) continue;
      out.push([(c - (cols - 1) / 2) * STEP, 0, -r * STEP]);
    }
  }
  return out;
}

const flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);

/**
 * Hyphae: for every tag, join the elements that carry it with the shortest
 * tree that reaches them all. Returns [{ tag, a, b }] with element ids.
 */
export function hyphae(specimens, cols) {
  const edges = [];
  for (const tag of TAGS) {
    const members = specimens.filter((s) => s.tags.includes(tag.id));
    if (members.length < 2) continue;
    const reached = [members[0]];
    const left = members.slice(1);
    while (left.length) {
      let best = null;
      for (const a of reached) {
        for (const b of left) {
          const d = flat(slotPosition(a.slot, cols), slotPosition(b.slot, cols));
          if (!best || d < best.d) best = { a, b, d };
        }
      }
      edges.push({ tag: tag.id, a: best.a.id, b: best.b.id });
      reached.push(best.b);
      left.splice(left.indexOf(best.b), 1);
    }
  }
  return edges;
}
