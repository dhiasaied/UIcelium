import { goTo } from '../lib/scroll.js';
import { useStore } from '../state/store.js';
import { Plus } from './Icons.jsx';

const LINKS = [['elements', 'Elements'], ['network', 'Network'], ['kinds', 'Kinds']];

export const Logo = () => (
  <span className="logo"><i>UI</i>celium</span>
);

export function Nav() {
  const section = useStore((s) => s.section);
  const jump = (id) => (e) => { e.preventDefault(); goTo(id); };
  return (
    <header className={`nav${section === 'top' ? '' : ' is-solid'}`}>
      <a href="#top" onClick={jump('top')} aria-label="UIcelium, back to the top"><Logo /></a>
      <nav aria-label="Main">
        {LINKS.map(([id, label]) => (
          <a key={id} href={`#${id}`} onClick={jump(id)} aria-current={section === id ? 'true' : undefined}>{label}</a>
        ))}
      </nav>
      <button type="button" className="btn btn-main" onClick={() => goTo('grow')}><Plus /> Grow yours</button>
    </header>
  );
}
