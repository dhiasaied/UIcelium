import { ELEMENTS, KINDS } from '../data/elements.js';
import { goTo } from '../lib/scroll.js';
import { useStore } from '../state/store.js';
import { Logo } from './Nav.jsx';

const AUTHOR = [
  ['GitHub', 'https://github.com/dhiasaied'],
  ['LinkedIn', 'https://www.linkedin.com/in/saied-dhia'],
  ['TikTok', 'https://www.tiktok.com/@devdhia'],
];

export function Ending() {
  const openElement = useStore((s) => s.openElement);
  return (
    <section id="end" className="ending">
      <div className="ending-call">
        <h2>Pick something.<br />It grows back.</h2>
        <button type="button" className="btn btn-main" onClick={() => goTo('elements')}>Back to the elements</button>
      </div>
      <footer>
        <div className="index">
          {KINDS.map((k) => (
            <div key={k.id}>
              <h3>{k.name}</h3>
              {ELEMENTS.filter((e) => e.kind === k.id).map((e) => (
                <button key={e.id} type="button" className="link" onClick={() => openElement(e.id)}>{e.name}</button>
              ))}
            </div>
          ))}
        </div>
        <div className="credits">
          <Logo />
          <p>Designed and built by Dhia Eddine Saied. An original project inspired by <a href="https://uiverse.io/" target="_blank" rel="noreferrer">Uiverse</a>.</p>
          <p>{AUTHOR.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noreferrer">{name}</a>)}</p>
        </div>
      </footer>
    </section>
  );
}
