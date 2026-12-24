/**
 * The colony. Every entry is one UI element and the fungus that plays it.
 * Order matters: neighbours (0,1), (2,3)… share a kind and stand side by side.
 */
export const PALETTE = [
  { id: 'amethyst', name: 'Amethyst deceiver', hex: '#6d54f7' },
  { id: 'elfcup', name: 'Scarlet elf cup', hex: '#ef3b2d' },
  { id: 'chanterelle', name: 'Chanterelle', hex: '#ff9320' },
  { id: 'verdigris', name: 'Verdigris agaric', hex: '#2fbf9f' },
  { id: 'milkcap', name: 'Indigo milk cap', hex: '#3b63ee' },
  { id: 'oyster', name: 'Pink oyster', hex: '#f58db4' },
  { id: 'sulphur', name: 'Sulphur shelf', hex: '#f3cb2b' },
  { id: 'parasol', name: 'Parasol', hex: '#e8dcc3' },
];

export const TAGS = [
  { id: 'press', label: 'press', hex: '#ef3b2d' },
  { id: 'motion', label: 'motion', hex: '#6d54f7' },
  { id: 'form', label: 'form', hex: '#2fbf9f' },
  { id: 'state', label: 'state', hex: '#ff9320' },
  { id: 'hover', label: 'hover', hex: '#f58db4' },
  { id: 'layout', label: 'layout', hex: '#f3cb2b' },
];

export const KINDS = [
  { id: 'buttons', name: 'Buttons', text: 'Caps that sink under your finger, and ink that rises to meet it.' },
  { id: 'loaders', name: 'Loaders', text: 'Rings and stems that keep moving while something else gets ready.' },
  { id: 'switches', name: 'Switches', text: 'Two states, or one choice out of three. Nothing in between.' },
  { id: 'inputs', name: 'Inputs', text: 'A trough to type into and a stem to slide along its rail.' },
  { id: 'cards', name: 'Cards', text: 'Shelves that fan apart and a veil that lifts to show the rest.' },
  { id: 'hints', name: 'Hints', text: 'A puff of explanation, and five small caps for an opinion.' },
];

const el = (id, name, fungus, kind, tags, hex, action, about) => ({
  id, name, fungus, kind, tags, action, about,
  design: { color: hex, round: 0.6, size: 1 },
});

export const ELEMENTS = [
  el('press-cap', 'Press Cap', 'Fly agaric', 'buttons', ['press', 'hover'], '#ef3b2d', 'Press it',
    'A solid button that sinks onto its own shadow when pressed.'),
  el('ink-cap', 'Ink Cap', 'Common ink cap', 'buttons', ['press', 'hover', 'motion'], '#6d54f7', 'Drip the ink',
    'An outlined button that fills with colour from the bottom edge.'),
  el('fairy-ring', 'Fairy Ring', 'Fairy ring champignon', 'loaders', ['motion', 'state'], '#e8dcc3', 'Pause the ring',
    'A spinner made of ten dots that swell one after another.'),
  el('rising-stems', 'Rising Stems', 'Velvet shank', 'loaders', ['motion', 'layout'], '#ff9320', 'Pause the stems',
    'Five bars that rise and fall for an unknown wait.'),
  el('cap-switch', 'Cap Switch', 'Verdigris agaric', 'switches', ['state', 'form', 'press'], '#2fbf9f', 'Flip it',
    'A checkbox switch with a knob that stretches as it travels.'),
  el('cup-radio', 'Cup Radio', 'Scarlet elf cup', 'switches', ['form', 'state'], '#ef3b2d', 'Move the choice',
    'A radio group where the marker lands with a small bounce.'),
  el('trough-input', 'Trough Input', 'Pin mould', 'inputs', ['form', 'layout'], '#3b63ee', 'Type a character',
    'A text field whose label climbs out of the way on focus.'),
  el('slide-stem', 'Slide Stem', 'Milk cap', 'inputs', ['form', 'state', 'motion'], '#f58db4', 'Slide it along',
    'A range slider with a tall, easy to grab thumb.'),
  el('shelf-card', 'Shelf Card', 'Turkey tail', 'cards', ['layout', 'hover'], '#ff9320', 'Fan the shelves',
    'A card with two more tucked behind it. They fan out on hover.'),
  el('veil-card', 'Veil Card', 'Veiled lady', 'cards', ['layout', 'hover', 'motion'], '#f3cb2b', 'Lift the veil',
    'A card whose cover slides up to show what is underneath.'),
  el('puffball-tip', 'Puffball Tip', 'Common puffball', 'hints', ['hover', 'press'], '#e8dcc3', 'Puff the spores',
    'A tooltip that pops from its trigger on hover and on focus.'),
  el('gill-rating', 'Gill Rating', 'Golden chanterelle', 'hints', ['state', 'press', 'form'], '#f3cb2b', 'Add a point',
    'A five step rating built from radio inputs, with no script.'),
];

export const byId = Object.fromEntries(ELEMENTS.map((e) => [e.id, e]));

/** Vacant tiles at the far end of the field, for elements the visitor grows. */
export const NURSERY_SIZE = 4;

/** Everything on the field: the twelve originals, then the visitor's own. */
export function allSpecimens(planted) {
  return [
    ...ELEMENTS.map((e, slot) => ({ ...e, slot, species: e.id })),
    ...planted.map((p) => ({
      ...byId[p.species], id: p.id, species: p.species, name: p.name,
      design: p.design, slot: ELEMENTS.length + p.bed, planted: true,
    })),
  ];
}

/** Every word of the query must start one of the element's own words. */
export function matches(element, query) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = [element.name, element.fungus, element.kind, element.about, ...element.tags].join(' ').toLowerCase().split(/[^a-z]+/);
  return words.every((w) => hay.some((h) => h.startsWith(w)));
}
