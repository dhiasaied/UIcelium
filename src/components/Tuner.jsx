import { PALETTE } from '../data/elements.js';

const Range = ({ label, value, min, max, step, onChange, text }) => (
  <label className="range">
    <span>{label}</span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))}
      style={{ '--at': `${((value - min) / (max - min)) * 100}%` }} aria-valuetext={text} />
    <output>{text}</output>
  </label>
);

/** Colour, roundness and size: the same three controls everywhere. */
export function Tuner({ design, onChange }) {
  const own = !PALETTE.some((p) => p.hex === design.color);
  return (
    <div className="tuner">
      <div className="swatches" role="group" aria-label="Colour">
        {PALETTE.map((p) => (
          <button key={p.id} type="button" title={p.name} aria-label={p.name} aria-pressed={design.color === p.hex} style={{ '--c': p.hex }} onClick={() => onChange({ color: p.hex })} />
        ))}
        <label className={`own${own ? ' is-on' : ''}`} style={{ '--c': own ? design.color : 'transparent' }} title="Your own colour">
          <input type="color" value={design.color} onChange={(e) => onChange({ color: e.target.value })} aria-label="Your own colour" />
        </label>
      </div>
      <Range label="Roundness" min={0} max={1} step={0.05} value={design.round} onChange={(round) => onChange({ round })} text={`${Math.round(design.round * 100)}%`} />
      <Range label="Size" min={0.7} max={1.3} step={0.05} value={design.size} onChange={(size) => onChange({ size })} text={`${Math.round(design.size * 100)}%`} />
    </div>
  );
}
