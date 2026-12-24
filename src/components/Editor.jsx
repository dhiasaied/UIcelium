import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { allSpecimens } from '../data/elements.js';
import { LABELS, snippet, toPage, toReact } from '../data/snippets.js';
import { calm, lockScroll } from '../lib/scroll.js';
import { designOf, useStore } from '../state/store.js';
import { Close, Next, Prev } from './Icons.jsx';
import { Preview } from './Preview.jsx';
import { Tuner } from './Tuner.jsx';

const TABS = ['HTML', 'CSS', 'React'];

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    /* Older browsers and plain http pages have no clipboard access. */
    const area = Object.assign(document.createElement('textarea'), { value: text });
    document.body.append(area);
    area.select();
    const done = document.execCommand('copy');
    area.remove();
    return done;
  }
}

function save(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/html' }));
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Editor({ id }) {
  const planted = useStore((s) => s.planted);
  const all = allSpecimens(planted);
  const at = all.findIndex((s) => s.id === id);
  const item = all[at];
  const design = useStore((s) => (item ? designOf(s, item) : null));
  const changed = useStore((s) => Boolean(s.designs[id]));
  const { close, openElement, tune, resetDesign, use, uproot } = useStore.getState();
  const [tab, setTab] = useState('HTML');
  const [note, setNote] = useState('');
  const root = useRef();
  const closer = useRef();

  useLayoutEffect(() => {
    lockScroll(true);
    closer.current?.focus({ preventScroll: true });
    const t = calm() ? null : gsap.from(root.current, { '--in': '105%', duration: 0.75, ease: 'power3.out' });
    return () => { t?.revert(); lockScroll(false); };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  useEffect(() => {
    if (!note) return undefined;
    const t = setTimeout(() => setNote(''), 2200);
    return () => clearTimeout(t);
  }, [note]);

  if (!item) return null;
  const label = item.planted ? item.name : LABELS[item.species];
  const code = snippet(item.species, design, label);
  const text = { HTML: code.html, CSS: code.css, React: toReact(item.species, code) }[tab];
  const step = (d) => openElement(all[(at + d + all.length) % all.length].id);

  return (
    <aside className="editor" role="dialog" aria-label={`${item.name} editor`} ref={root} data-lenis-prevent>
      <div className="editor-top">
        <button type="button" className="icon-btn" onClick={() => step(-1)} aria-label="Previous element"><Prev /></button>
        <button type="button" className="icon-btn" onClick={() => step(1)} aria-label="Next element"><Next /></button>
        <button type="button" className="icon-btn is-last" onClick={close} aria-label="Close the editor" ref={closer}><Close /></button>
      </div>
      <div className="editor-body">
        <h2>{item.name}</h2>
        <p>{item.about} <span className="dim">Played by the {item.fungus.toLowerCase()}.</span></p>
        <Preview species={item.species} design={design} label={label} />
        <div className="row">
          <button type="button" className="btn btn-pale" onClick={() => use(id)}>{item.action}</button>
          {changed && <button type="button" className="btn btn-quiet" onClick={() => resetDesign(id)}>Reset</button>}
          {item.planted && <button type="button" className="btn btn-quiet" onClick={() => uproot(id)}>Uproot</button>}
        </div>
        <Tuner design={design} onChange={(patch) => tune(id, patch)} />
        <div className="code">
          <div className="tabs" role="group" aria-label="Code format">
            {TABS.map((t) => <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}
          </div>
          <pre tabIndex={0} aria-label={`${tab} code`}><code>{text}</code></pre>
        </div>
      </div>
      <div className="editor-foot">
        <button type="button" className="btn btn-main" onClick={async () => setNote((await copyText(text)) ? `${tab} copied` : 'Copying was blocked. Select the code instead.')}>
          Copy {tab}
        </button>
        <button type="button" className="btn btn-quiet" onClick={() => { save(`${item.species}.html`, toPage(code, item.name)); setNote('Page downloaded'); }}>Download page</button>
        <span role="status">{note}</span>
      </div>
    </aside>
  );
}
