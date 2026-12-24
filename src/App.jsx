import { Component, Suspense, lazy, useEffect, useState } from 'react';
import { Nav } from './components/Nav.jsx';
import { Hero } from './components/Hero.jsx';
import { ElementsSection, KindsSection, NetworkSection } from './components/Sections.jsx';
import { GrowSection } from './components/GrowSection.jsx';
import { Ending } from './components/Ending.jsx';
import { Editor } from './components/Editor.jsx';
import { startScroll } from './lib/scroll.js';
import { useHashRoute } from './lib/route.js';
import { useStore } from './state/store.js';

const Experience = lazy(() => import('./scene/Experience.jsx').then((m) => ({ default: m.Experience })));

/** If the 3D scene cannot start, the page still works as a plain library. */
class SceneGuard extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    useStore.getState().setReady();
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <p className="no-scene" role="status">3D is not available in this browser. You can still open every element, tune it and copy its code.</p>;
  }
}

export default function App() {
  const ready = useStore((s) => s.ready);
  const open = useStore((s) => s.open);
  /* The page never waits long for the 3D field: it opens and the field fades in later. */
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setWaited(true), 2500);
    return () => clearTimeout(t);
  }, []);
  const covered = !ready && !waited;
  useEffect(() => startScroll(), []);
  useHashRoute();
  return (
    <>
      <div className={`stage${ready ? ' is-ready' : ''}`} aria-hidden="true">
        <SceneGuard><Suspense fallback={null}><Experience /></Suspense></SceneGuard>
      </div>
      <div id="ground" aria-hidden="true" />
      <div className="page" inert={Boolean(open)}>
        <Nav />
        <main>
          <Hero />
          <ElementsSection />
          <NetworkSection />
          <KindsSection />
          <GrowSection />
          <Ending />
        </main>
      </div>
      {open && <Editor key={open} id={open} />}
      <div className={`cover${covered ? '' : ' is-gone'}`} aria-hidden={!covered}>
        <span>Growing the field</span>
      </div>
    </>
  );
}
