import { useEffect } from 'react';
import { byId } from '../data/elements.js';
import { useStore } from '../state/store.js';

/** Each element has its own address, such as #cap-switch. */
export function useHashRoute() {
  useEffect(() => {
    const follow = () => {
      const id = window.location.hash.slice(1);
      if (Object.hasOwn(byId, id)) useStore.getState().openElement(id);
    };
    follow();
    window.addEventListener('hashchange', follow);
    const stop = useStore.subscribe((s, old) => {
      if (s.open === old.open) return;
      const { pathname, search } = window.location;
      const hash = Object.hasOwn(byId, s.open || '') ? `#${s.open}` : '';
      window.history.replaceState(null, '', pathname + search + hash);
    });
    return () => {
      window.removeEventListener('hashchange', follow);
      stop();
    };
  }, []);
}
