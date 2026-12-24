import Lenis from 'lenis';
import gsap from 'gsap';
import { SECTIONS } from './layout.js';
import { useStore } from '../state/store.js';

/** Shared, non-reactive values read by the 3D scene on every frame. */
export const page = { place: 0, pointerX: 0, pointerY: 0, touch: false };

export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis = null;
let tops = [];

function measure() {
  tops = SECTIONS.map((id) => {
    const el = document.getElementById(id);
    return el ? el.getBoundingClientRect().top + window.scrollY : 0;
  });
  tops.push(document.documentElement.scrollHeight);
  read();
}

function read() {
  /* The last section can never reach the top of the window, so the final stretch is rescaled. */
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  let i = 0;
  while (i < SECTIONS.length - 1 && y >= Math.min(tops[i + 1], max - 1)) i++;
  const from = tops[i];
  const to = Math.min(tops[i + 1], i === SECTIONS.length - 2 ? max : Infinity);
  page.place = i + Math.min(1, Math.max(0, (y - from) / Math.max(1, to - from)));
  useStore.getState().setSection(SECTIONS[Math.floor(Math.min(page.place + 0.35, SECTIONS.length - 1))]);
}

export function startScroll() {
  measure();
  const tick = (time) => lenis?.raf(time * 1000);
  if (!calm()) {
    lenis = new Lenis({ lerp: 0.11 });
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
  }
  const point = (e) => {
    page.touch = e.pointerType === 'touch';
    page.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    page.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
  };
  const watcher = new ResizeObserver(measure);
  watcher.observe(document.body);
  window.addEventListener('scroll', read, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('pointermove', point, { passive: true });
  window.addEventListener('pointerdown', point, { passive: true, capture: true });
  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
    watcher.disconnect();
    window.removeEventListener('scroll', read);
    window.removeEventListener('resize', measure);
    window.removeEventListener('pointermove', point);
    window.removeEventListener('pointerdown', point, { capture: true });
  };
}

export function goTo(id) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.5 });
  else el.scrollIntoView();
}

/** The page behind the editor stays put while it is open. */
export function lockScroll(locked) {
  if (locked) lenis?.stop();
  else lenis?.start();
  document.documentElement.classList.toggle('is-locked', locked);
}
