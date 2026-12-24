import { inkOn, mix } from '../lib/color.js';

export const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* Shared by every template: c colour, ink text on colour, deep darker colour, r radius in em. */
const tokens = ({ color, round, size }) => ({
  c: color,
  ink: inkOn(color),
  deep: mix(color, '#000000', 0.42),
  r: (max) => `${+(round * max).toFixed(2)}em`,
  fs: `${+(16 * size).toFixed(1)}px`,
});

const TEMPLATES = {
  'press-cap': (t, label) => ({
    html: `<button class="press-cap" type="button">${label}</button>`,
    css: `.press-cap {
  font: 700 ${t.fs}/1 system-ui, sans-serif;
  padding: 1em 1.8em;
  border: 0;
  border-radius: ${t.r(1.6)};
  color: ${t.ink};
  background: ${t.c};
  box-shadow: 0 0.45em 0 ${t.deep};
  cursor: pointer;
  transition: transform 0.12s, box-shadow 0.12s;
}
.press-cap:hover {
  transform: translateY(0.1em);
  box-shadow: 0 0.35em 0 ${t.deep};
}
.press-cap:active {
  transform: translateY(0.45em);
  box-shadow: 0 0 0 ${t.deep};
}
.press-cap:focus-visible {
  outline: 3px solid ${t.c};
  outline-offset: 0.7em;
}`,
  }),
  'ink-cap': (t, label) => ({
    html: `<button class="ink-cap" type="button">
  <span>${label}</span>
</button>`,
    css: `.ink-cap {
  position: relative;
  overflow: hidden;
  font: 700 ${t.fs}/1 system-ui, sans-serif;
  padding: 1em 1.8em;
  border: 2px solid ${t.c};
  border-radius: ${t.r(1.6)};
  color: #f4f1ea;
  background: #161517;
  cursor: pointer;
  transition: color 0.3s;
}
.ink-cap::before {
  content: "";
  position: absolute;
  left: -10%;
  top: 100%;
  width: 120%;
  height: 260%;
  border-radius: 45%;
  background: ${t.c};
  transition: transform 0.55s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.ink-cap span {
  position: relative;
}
.ink-cap:hover,
.ink-cap:focus-visible {
  color: ${t.ink};
}
.ink-cap:hover::before,
.ink-cap:focus-visible::before {
  transform: translateY(-70%);
}`,
  }),
  'fairy-ring': (t, label) => ({
    html: `<div class="fairy-ring" role="status" aria-label="${label}">
${Array.from({ length: 10 }, (_, i) => `  <i style="--i: ${i}"></i>`).join('\n')}
</div>`,
    css: `.fairy-ring {
  position: relative;
  width: 5em;
  height: 5em;
  font-size: ${t.fs};
}
.fairy-ring i {
  position: absolute;
  inset: calc(50% - 0.4em);
  border-radius: ${Math.round(50 * Math.max(0.2, Math.min(1, +t.r(1.4).replace('em', ''))))}%;
  background: ${t.c};
  transform: rotate(calc(var(--i) * 36deg)) translateY(-2em) scale(0.4);
  animation: fairy-ring 1.2s calc(var(--i) * 0.12s) infinite ease-in-out;
}
@keyframes fairy-ring {
  30% {
    transform: rotate(calc(var(--i) * 36deg)) translateY(-2em) scale(1.1);
  }
  70% {
    transform: rotate(calc(var(--i) * 36deg)) translateY(-2em) scale(0.4);
  }
}`,
  }),
  'rising-stems': (t, label) => ({
    html: `<div class="rising-stems" role="status" aria-label="${label}">
${Array.from({ length: 5 }, (_, i) => `  <i style="--i: ${i}"></i>`).join('\n')}
</div>`,
    css: `.rising-stems {
  display: flex;
  align-items: flex-end;
  gap: 0.4em;
  height: 4em;
  font-size: ${t.fs};
}
.rising-stems i {
  width: 0.8em;
  height: 100%;
  border-radius: ${t.r(0.65)};
  background: ${t.c};
  transform-origin: bottom;
  animation: rising-stems 1s calc(var(--i) * 0.13s) infinite alternate ease-in-out;
}
@keyframes rising-stems {
  from {
    transform: scaleY(0.25);
  }
}`,
  }),
  'cap-switch': (t, label) => ({
    html: `<label class="cap-switch">
  <input type="checkbox" role="switch" checked>
  <span>${label}</span>
</label>`,
    css: `.cap-switch {
  display: inline-flex;
  align-items: center;
  gap: 0.8em;
  font: 600 ${t.fs}/1 system-ui, sans-serif;
  color: #f4f1ea;
  cursor: pointer;
}
.cap-switch input {
  appearance: none;
  position: relative;
  width: 3.8em;
  height: 2.1em;
  margin: 0;
  border-radius: ${t.r(1.75)};
  background: #3a383c;
  font-size: 1em;
  cursor: pointer;
  transition: background 0.25s;
}
.cap-switch input::before {
  content: "";
  position: absolute;
  left: 0.25em;
  top: 0.25em;
  width: 1.6em;
  height: 1.6em;
  border-radius: ${t.r(1.35)};
  background: #f4f1ea;
  transition: left 0.25s, width 0.15s;
}
.cap-switch input:checked {
  background: ${t.c};
}
.cap-switch input:checked::before {
  left: 1.95em;
}
.cap-switch input:active::before {
  width: 2em;
}
.cap-switch input:checked:active::before {
  left: 1.55em;
}
.cap-switch input:focus-visible {
  outline: 3px solid ${t.c};
  outline-offset: 3px;
}`,
  }),
  'cup-radio': (t, label) => ({
    html: `<fieldset class="cup-radio">
  <legend>${label}</legend>
  <label><input type="radio" name="cup" checked> Small</label>
  <label><input type="radio" name="cup"> Medium</label>
  <label><input type="radio" name="cup"> Large</label>
</fieldset>`,
    css: `.cup-radio {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8em 1.3em;
  margin: 0;
  padding: 0;
  border: 0;
  font: 600 ${t.fs}/1.2 system-ui, sans-serif;
  color: #f4f1ea;
}
.cup-radio legend {
  margin-bottom: 0.8em;
}
.cup-radio label {
  display: flex;
  align-items: center;
  gap: 0.5em;
  cursor: pointer;
}
.cup-radio input {
  appearance: none;
  display: grid;
  place-items: center;
  width: 1.6em;
  height: 1.6em;
  margin: 0;
  border: 0.2em solid ${t.c};
  border-radius: ${t.r(1.4)};
  font-size: 1em;
  cursor: pointer;
}
.cup-radio input::before {
  content: "";
  width: 0.7em;
  height: 0.7em;
  border-radius: ${t.r(0.6)};
  background: ${t.c};
  transform: translateY(-1em) scale(0);
  transition: transform 0.35s cubic-bezier(0.3, 1.9, 0.5, 1);
}
.cup-radio input:checked::before {
  transform: none;
}
.cup-radio input:focus-visible {
  outline: 3px solid #f4f1ea;
  outline-offset: 2px;
}`,
  }),
  'trough-input': (t, label) => ({
    html: `<label class="trough-input">
  <input type="text" placeholder=" ">
  <span>${label}</span>
</label>`,
    css: `.trough-input {
  position: relative;
  display: block;
  width: 15em;
  max-width: 100%;
  font: 500 ${t.fs}/1 system-ui, sans-serif;
}
.trough-input input {
  box-sizing: border-box;
  width: 100%;
  padding: 1.6em 1em 0.7em;
  border: 2px solid #57545b;
  border-radius: ${t.r(1.3)};
  color: #f4f1ea;
  background: #161517;
  font: inherit;
  outline: 0;
  transition: border-color 0.2s;
}
.trough-input span {
  position: absolute;
  left: 1.1em;
  top: 1.25em;
  color: #b9b4ac;
  pointer-events: none;
  transform-origin: left top;
  transition: transform 0.2s, color 0.2s;
}
.trough-input input:focus {
  border-color: ${t.c};
}
.trough-input input:focus + span,
.trough-input input:not(:placeholder-shown) + span {
  transform: translateY(-0.6em) scale(0.75);
  color: ${mix(t.c, '#ffffff', 0.35)};
}`,
  }),
  'slide-stem': (t, label) => ({
    html: `<label class="slide-stem">
  <span>${label}</span>
  <input type="range" min="0" max="100" value="60">
</label>`,
    css: `.slide-stem {
  display: grid;
  gap: 0.9em;
  width: 15em;
  max-width: 100%;
  font: 600 ${t.fs}/1 system-ui, sans-serif;
  color: #f4f1ea;
}
.slide-stem input {
  width: 100%;
  height: 2.2em;
  margin: 0;
  font-size: 1em;
  accent-color: ${t.c};
  appearance: none;
  background: none;
  cursor: grab;
}
.slide-stem input::-webkit-slider-runnable-track {
  height: 0.5em;
  border-radius: ${t.r(0.4)};
  background: #57545b;
}
.slide-stem input::-moz-range-track {
  height: 0.5em;
  border-radius: ${t.r(0.4)};
  background: #57545b;
}
.slide-stem input::-moz-range-progress {
  height: 0.5em;
  border-radius: ${t.r(0.4)};
  background: ${t.c};
}
.slide-stem input::-webkit-slider-thumb {
  appearance: none;
  width: 1.2em;
  height: 2.2em;
  margin-top: -0.85em;
  border: 0;
  border-radius: ${t.r(1)};
  background: ${t.c};
}
.slide-stem input::-moz-range-thumb {
  width: 1.2em;
  height: 2.2em;
  border: 0;
  border-radius: ${t.r(1)};
  background: ${t.c};
}
.slide-stem input:focus-visible {
  outline: 3px solid ${t.c};
  outline-offset: 4px;
}`,
  }),
  'shelf-card': (t, label) => ({
    html: `<article class="shelf-card" tabindex="0">
  <h3>${label}</h3>
  <p>Two more shelves are waiting behind this one.</p>
</article>`,
    css: `.shelf-card {
  position: relative;
  width: 12em;
  padding: 1.4em;
  border-radius: ${t.r(1.6)};
  color: ${t.ink};
  background: ${t.c};
  font: 400 ${t.fs}/1.45 system-ui, sans-serif;
}
.shelf-card::before,
.shelf-card::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: ${mix(t.c, '#000000', 0.3)};
  transform-origin: 50% 120%;
  transition: transform 0.4s cubic-bezier(0.3, 1.5, 0.5, 1);
}
.shelf-card::after {
  z-index: -2;
  background: ${mix(t.c, '#000000', 0.55)};
}
.shelf-card:hover::before,
.shelf-card:focus-visible::before {
  transform: rotate(-9deg);
}
.shelf-card:hover::after,
.shelf-card:focus-visible::after {
  transform: rotate(9deg);
}
.shelf-card h3 {
  margin: 0 0 0.3em;
  font-size: 1.25em;
}
.shelf-card p {
  margin: 0;
}`,
  }),
  'veil-card': (t, label) => ({
    html: `<article class="veil-card" tabindex="0">
  <p>Here is the part that was hidden under the veil.</p>
  <h3>${label}</h3>
</article>`,
    css: `.veil-card {
  position: relative;
  display: grid;
  align-content: end;
  overflow: hidden;
  box-sizing: border-box;
  width: 13em;
  height: 10em;
  padding: 1.3em;
  border-radius: ${t.r(1.6)};
  color: #f4f1ea;
  background: #29272b;
  font: 400 ${t.fs}/1.45 system-ui, sans-serif;
}
.veil-card p {
  margin: 0;
}
.veil-card h3 {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  margin: 0;
  color: ${t.ink};
  background: ${t.c};
  font-size: 1.35em;
  transition: transform 0.5s cubic-bezier(0.3, 0.9, 0.3, 1);
}
.veil-card:hover h3,
.veil-card:focus-visible h3 {
  transform: translateY(-62%);
}`,
  }),
  'puffball-tip': (t, label) => ({
    html: `<button class="puffball-tip" type="button" aria-describedby="puff">
  ${label}
  <span role="tooltip" id="puff">A small, helpful cloud</span>
</button>`,
    css: `.puffball-tip {
  position: relative;
  padding: 0.9em 1.5em;
  border: 2px solid #57545b;
  border-radius: ${t.r(1.5)};
  color: #f4f1ea;
  background: #161517;
  font: 600 ${t.fs}/1 system-ui, sans-serif;
  cursor: help;
}
.puffball-tip span {
  position: absolute;
  left: 50%;
  bottom: calc(100% + 0.8em);
  padding: 0.7em 1em;
  border-radius: ${t.r(1.3)};
  color: ${t.ink};
  background: ${t.c};
  font-size: 0.9em;
  white-space: nowrap;
  opacity: 0;
  transform: translate(-50%, 1em) scale(0.4);
  transform-origin: 50% 130%;
  transition: transform 0.35s cubic-bezier(0.3, 1.7, 0.5, 1), opacity 0.15s;
  pointer-events: none;
}
.puffball-tip:hover span,
.puffball-tip:focus-visible span {
  opacity: 1;
  transform: translate(-50%, 0);
}`,
  }),
  'gill-rating': (t, label) => ({
    html: `<fieldset class="gill-rating">
  <legend>${label}</legend>
${[1, 2, 3, 4, 5].map((n) => `  <input type="radio" name="gill" aria-label="${n} of 5"${n === 3 ? ' checked' : ''}>`).join('\n')}
</fieldset>`,
    css: `.gill-rating {
  display: flex;
  gap: 0.35em;
  margin: 0;
  padding: 0;
  border: 0;
  font: 600 ${t.fs}/1.2 system-ui, sans-serif;
  color: #f4f1ea;
}
.gill-rating legend {
  margin-bottom: 0.8em;
}
.gill-rating input {
  appearance: none;
  width: 2.2em;
  height: 2.2em;
  margin: 0;
  border-radius: ${t.r(1.8)};
  background: ${t.c};
  font-size: 1em;
  cursor: pointer;
  transition: transform 0.2s, background 0.2s;
}
.gill-rating input:hover {
  transform: translateY(-0.2em);
}
.gill-rating input:checked ~ input {
  background: #3a383c;
}
.gill-rating input:focus-visible {
  outline: 3px solid #f4f1ea;
  outline-offset: 2px;
}`,
  }),
};

export const LABELS = {
  'press-cap': 'Press me', 'ink-cap': 'Fill me in', 'fairy-ring': 'Loading', 'rising-stems': 'Loading',
  'cap-switch': 'Let it grow', 'cup-radio': 'Pick a cup', 'trough-input': 'Your name', 'slide-stem': 'Moisture',
  'shelf-card': 'Top shelf', 'veil-card': 'Look under', 'puffball-tip': 'Hover over me', 'gill-rating': 'Rate this',
};

/** HTML + CSS for one species with one design. */
export function snippet(species, design, label = LABELS[species]) {
  return TEMPLATES[species](tokens(design), escapeHtml(label));
}

const pascal = (id) => id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');

/** The same element as a React component. */
export function toReact(species, { html }) {
  const jsx = html
    .replace(/\bclass=/g, 'className=')
    .replace(/\btabindex="0"/g, 'tabIndex={0}')
    .replace(/ checked(?=[ >])/g, ' defaultChecked')
    .replace(/ value="(\d+)"/g, ' defaultValue={$1}')
    .replace(/style="--i: (\d+)"/g, "style={{ '--i': $1 }}")
    .replace(/<input([^>]*?)>/g, '<input$1 />');
  const body = jsx.split('\n').map((l) => `    ${l}`).join('\n');
  return `import './${species}.css';

export function ${pascal(species)}() {
  return (
${body}
  );
}`;
}

/** A complete page: used by the live preview and the download button. */
export function toPage({ html, css }, title) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
body {
  display: grid;
  place-items: center;
  min-height: 100vh;
  margin: 0;
  background: #1c1b1d;
  isolation: isolate;
}
${css}
</style>
</head>
<body>
${html}
</body>
</html>`;
}
