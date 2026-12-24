import { useEffect, useMemo, useRef } from 'react';
import { snippet, toPage } from '../data/snippets.js';

/**
 * The real component, running from the exact code the visitor copies. The
 * frame is sandboxed without scripts, and only its stylesheet is swapped while
 * tuning, so the element keeps its state.
 */
export function Preview({ species, design, label }) {
  const frame = useRef();
  const code = snippet(species, design, label);
  const latest = useRef(code);
  latest.current = code;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const page = useMemo(() => toPage(code, label || species), [species, label]);

  const paint = () => {
    const doc = frame.current?.contentDocument;
    const style = doc?.querySelector('style');
    if (style) style.textContent = toPage(latest.current, '').match(/<style>([\s\S]*)<\/style>/)[1];
  };
  useEffect(paint, [code.css]);

  return <iframe ref={frame} className="preview" title={`Live preview: ${label || species}`} sandbox="allow-same-origin" srcDoc={page} onLoad={paint} />;
}
