import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ELEMENTS, matches } from '../data/elements.js';
import { calm, goTo } from '../lib/scroll.js';
import { useStore } from '../state/store.js';
import { Close, Search } from './Icons.jsx';

const TITLE = [['A', 'living', 'library'], ['of', 'UI', 'elements']];

function SearchBar() {
  const query = useStore((s) => s.query);
  const { setQuery, openElement, setTag } = useStore.getState();
  const found = query.trim() ? ELEMENTS.filter((e) => matches(e, query)) : [];
  const submit = (e) => {
    e.preventDefault();
    if (useStore.getState().tag) setTag(useStore.getState().tag);
    if (found.length === 1) openElement(found[0].id);
    else goTo('elements');
  };
  return (
    <form className="search" role="search" onSubmit={submit}>
      <Search />
      <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search elements"
        placeholder="Search by name, tag or fungus" autoComplete="off" spellCheck="false" enterKeyHint="search" />
      {query && <button type="button" className="icon-btn" aria-label="Clear the search" onClick={() => setQuery('')}><Close /></button>}
      <button type="submit" className="btn btn-main">Search</button>
      {query.trim() && (
        <div className="found">
          <p role="status">{found.length ? `${found.length} of ${ELEMENTS.length} elements` : 'Nothing grows under that name. Try "form", "hover" or "card".'}</p>
          <ul>
            {found.slice(0, 5).map((e) => (
              <li key={e.id}>
                <button type="button" onClick={() => openElement(e.id)}>
                  <i style={{ background: e.design.color }} /><b>{e.name}</b><span>{e.fungus}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}

export function Hero() {
  const root = useRef();
  const ready = useStore((s) => s.ready);
  useEffect(() => {
    if (!ready || calm()) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('h1 span span', { yPercent: 115, duration: 1.1, stagger: 0.06, ease: 'power4.out', delay: 0.15 });
      gsap.from('.hero-text, .search', { y: 24, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', delay: 0.6, clearProps: 'all' });
    }, root);
    return () => ctx.revert();
  }, [ready]);
  return (
    <section id="top" className="hero" ref={root}>
      <h1 aria-label="A living library of UI elements">
        {TITLE.map((line) => (
          <span key={line[0]} className="line" aria-hidden="true">{line.map((w) => <span key={w}>{w}</span>)}</span>
        ))}
      </h1>
      <p className="hero-text">Twelve HTML and CSS components, grown as fungi on one shared network.<br /> Press one to see it work. Take the code home.</p>
      <SearchBar />
    </section>
  );
}
