/** Ruhiger Stempel „geschafft“. */
export function Stempel({ klein = false, text = 'geschafft' }: { klein?: boolean; text?: string }) {
  return <span className={`pw-stempel${klein ? ' pw-klein' : ''}`}>✓ {text}</span>;
}
