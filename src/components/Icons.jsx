const Icon = ({ children, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

export const Search = () => <Icon><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Icon>;
export const Close = () => <Icon><path d="M6 6l12 12M18 6 6 18" /></Icon>;
export const Plus = () => <Icon size={18}><path d="M12 5v14M5 12h14" /></Icon>;
export const Prev = () => <Icon><path d="m15 5-7 7 7 7" /></Icon>;
export const Next = () => <Icon><path d="m9 5 7 7-7 7" /></Icon>;
