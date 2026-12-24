import { useState } from 'react';
import { ELEMENTS, KINDS, TAGS, allSpecimens, matches } from '../data/elements.js';
import { useStore } from '../state/store.js';
import { Close } from './Icons.jsx';

function Tags() {
  const tag = useStore((s) => s.tag);
  const setTag = useStore((s) => s.setTag);
  return (
    <div className="tags" role="group" aria-label="Filter by tag">
      {TAGS.map((t) => (
        <button key={t.id} type="button" className="tag" aria-pressed={tag === t.id} style={{ '--tag': t.hex }} onClick={() => setTag(t.id)}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function ElementsSection() {
  const query = useStore((s) => s.query);
  const tag = useStore((s) => s.tag);
  const planted = useStore((s) => s.planted);
  const all = allSpecimens(planted);
  const awake = all.filter((e) => matches(e, query) && (!tag || e.tags.includes(tag))).length;
  return (
    <section id="elements" className="elements">
      <div className="bar">
        <h2>Every tile is alive</h2>
        <Tags />
        <p role="status">{awake} of {all.length} showing</p>
        {(query || tag) && (
          <button type="button" className="btn btn-quiet" onClick={() => { useStore.getState().setQuery(''); if (tag) useStore.getState().setTag(tag); }}>
            <Close /> Show all
          </button>
        )}
      </div>
    </section>
  );
}

export function NetworkSection() {
  const tag = useStore((s) => s.tag);
  const { openElement, use } = useStore.getState();
  const [turn, setTurn] = useState(0);
  const kin = tag ? ELEMENTS.filter((e) => e.tags.includes(tag)) : [];
  const send = () => {
    const pool = kin.length ? kin : ELEMENTS;
    use(pool[turn % pool.length].id);
    setTurn(turn + 1);
  };
  return (
    <section id="network" className="stop">
      <div className="stick">
        <div className="panel">
          <h2>Below the tiles, everything is connected</h2>
          <p>Elements that share a tag share a thread. Pick a tag to light its part of the network.</p>
          <Tags />
          {tag && (
            <p className="kin">
              {kin.map((e) => <button key={e.id} type="button" className="link" onClick={() => openElement(e.id)}>{e.name}</button>)}
            </p>
          )}
          <button type="button" className="btn btn-pale" onClick={send}>Send a pulse</button>
        </div>
      </div>
    </section>
  );
}

export function KindsSection() {
  const kind = useStore((s) => s.kind);
  const { setKind, openElement, use } = useStore.getState();
  return (
    <section id="kinds" className="stop">
      <div className="stick">
        <div className="panel kinds">
          <h2>What are you building?</h2>
          <ul>
            {KINDS.map((k) => {
              const active = k.id === kind;
              return (
                <li key={k.id} className={active ? 'is-active' : ''}>
                  <button type="button" className="kind" aria-expanded={active} onClick={() => setKind(k.id)}>{k.name}</button>
                  {active && (
                    <div className="kind-body">
                      <p>{k.text}</p>
                      <div className="pair">
                        {ELEMENTS.filter((e) => e.kind === k.id).map((e) => (
                          <button key={e.id} type="button" className="btn btn-quiet" onPointerEnter={(ev) => ev.pointerType === 'mouse' && use(e.id)} onClick={() => openElement(e.id)}>
                            <i style={{ background: e.design.color }} />{e.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
