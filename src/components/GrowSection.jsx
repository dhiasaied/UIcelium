import { useState } from 'react';
import { ELEMENTS, NURSERY_SIZE, byId } from '../data/elements.js';
import { useStore } from '../state/store.js';
import { Tuner } from './Tuner.jsx';

export function GrowSection() {
  const draft = useStore((s) => s.draft);
  const planted = useStore((s) => s.planted);
  const { setDraft, plant, uproot, openElement } = useStore.getState();
  const [note, setNote] = useState('');
  const full = planted.length >= NURSERY_SIZE;

  const submit = (e) => {
    e.preventDefault();
    const item = plant();
    if (item) setNote(`${item.name} is planted. It is saved in this browser.`);
  };

  return (
    <section id="grow" className="stop is-right">
      <div className="stick">
        <form className="panel grow" onSubmit={submit}>
          <h2>Grow your own</h2>
          <p>{full ? 'The nursery is full. Uproot one to make room.' : 'Choose a species and shape it. It takes root in the empty tile as you go.'}</p>
          {!full && (
            <>
              <div className="fields">
                <label className="field">
                  <span>Species</span>
                  <select value={draft.species} onChange={(e) => setDraft({ species: e.target.value, design: { ...draft.design, color: byId[e.target.value].design.color } })}>
                    {ELEMENTS.map((el) => <option key={el.id} value={el.id}>{el.name}</option>)}
                  </select>
                </label>
                <label className="field">
                  <span>Name</span>
                  <input type="text" maxLength={24} value={draft.name} placeholder={`My ${byId[draft.species].name}`} onChange={(e) => setDraft({ name: e.target.value })} autoComplete="off" />
                </label>
              </div>
              <Tuner design={draft.design} onChange={(patch) => setDraft({ design: { ...draft.design, ...patch } })} />
              <button type="submit" className="btn btn-main btn-wide">Plant it</button>
            </>
          )}
          <p className="note" role="status">{note}</p>
          {planted.length > 0 && (
            <ul className="nursery" aria-label="Your nursery">
              {planted.map((p) => (
                <li key={p.id}>
                  <i style={{ background: p.design.color }} />
                  <button type="button" className="link" onClick={() => openElement(p.id)}>{p.name}</button>
                  <button type="button" className="link is-dim" aria-label={`Uproot ${p.name}`} onClick={() => { uproot(p.id); setNote(`${p.name} is uprooted.`); }}>Uproot</button>
                </li>
              ))}
            </ul>
          )}
        </form>
      </div>
    </section>
  );
}
