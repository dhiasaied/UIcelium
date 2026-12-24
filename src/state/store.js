import { create } from 'zustand';
import { ELEMENTS, NURSERY_SIZE, byId } from '../data/elements.js';
import { isHex } from '../lib/color.js';
import { clamp } from '../lib/random.js';

const KEY = 'uicelium.nursery';

const cleanDesign = (d) => ({
  color: isHex(d?.color) ? d.color : '#6d54f7',
  round: clamp(Number(d?.round) || 0),
  size: clamp(Number(d?.size) || 1, 0.7, 1.3),
});

/** Read saved elements, dropping anything that is not in the expected shape. */
export function readNursery(raw) {
  try {
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    const beds = new Set();
    return list
      .filter((p) => byId[p?.species] && Number.isInteger(p.bed) && p.bed >= 0 && p.bed < NURSERY_SIZE
        && !beds.has(p.bed) && beds.add(p.bed))
      .map((p) => ({
        id: `own-${p.bed}`, bed: p.bed, species: p.species,
        name: String(p.name || byId[p.species].name).slice(0, 24), design: cleanDesign(p.design),
      }));
  } catch {
    return [];
  }
}

const load = () => {
  try {
    return readNursery(localStorage.getItem(KEY));
  } catch {
    return [];
  }
};

const save = (planted) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(planted));
  } catch {
    /* Private mode: the element lives until the page closes. */
  }
};

export const freeBed = (planted) => {
  for (let bed = 0; bed < NURSERY_SIZE; bed++) if (!planted.some((p) => p.bed === bed)) return bed;
  return -1;
};

export const useStore = create((set, get) => ({
  ready: false,
  /** The part of the page the visitor is in. */
  section: 'top',
  query: '',
  tag: null,
  kind: 'buttons',
  hovered: null,
  open: null,
  /** How often each element has been used. Models derive their state from it. */
  uses: {},
  /** The last use, for the pulse that runs through the network. */
  pulse: { id: null, n: 0 },
  /** Changes made in the editor, by element id. */
  designs: {},
  planted: load(),
  draft: { species: 'press-cap', name: '', design: { ...byId['press-cap'].design, color: '#2fbf9f' } },

  setSection: (section) => { if (get().section !== section) set({ section, hovered: null }); },
  setReady: () => set({ ready: true }),
  setQuery: (query) => set({ query }),
  setTag: (tag) => set((s) => ({ tag: s.tag === tag ? null : tag })),
  setKind: (kind) => set({ kind }),
  setHovered: (hovered) => set({ hovered }),
  openElement: (open) => set({ open, hovered: null }),
  close: () => set({ open: null }),

  use: (id) => set((s) => ({
    uses: { ...s.uses, [id]: (s.uses[id] || 0) + 1 },
    pulse: { id, n: s.pulse.n + 1 },
  })),

  tune: (id, patch) => {
    const { planted, designs } = get();
    if (planted.some((p) => p.id === id)) {
      const next = planted.map((p) => (p.id === id ? { ...p, design: { ...p.design, ...patch } } : p));
      save(next);
      set({ planted: next });
    } else {
      set({ designs: { ...designs, [id]: { ...(designs[id] || byId[id].design), ...patch } } });
    }
  },
  resetDesign: (id) => set((s) => {
    const designs = { ...s.designs };
    delete designs[id];
    return { designs };
  }),

  setDraft: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),
  plant: () => {
    const { planted, draft } = get();
    const bed = freeBed(planted);
    if (bed < 0) return null;
    const id = `own-${bed}`;
    const item = {
      id, bed, species: draft.species, design: draft.design,
      name: draft.name.trim().slice(0, 24) || `My ${byId[draft.species].name}`,
    };
    const next = [...planted, item];
    save(next);
    set((s) => ({ planted: next, draft: { ...draft, name: '' }, pulse: { id, n: s.pulse.n + 1 } }));
    return item;
  },
  uproot: (id) => {
    const next = get().planted.filter((p) => p.id !== id);
    save(next);
    set((s) => ({ planted: next, open: s.open === id ? null : s.open, hovered: null }));
  },
}));

export const designOf = (s, specimen) => s.designs[specimen.id] || specimen.design;

export const elementIds = ELEMENTS.map((e) => e.id);
