import { ReactNode, useEffect, useRef } from 'react';
import { sprechStand } from './speech';

/** Hinweis auf der gesperrten Übungsfläche. Der Balken füllt sich, während gesprochen (oder gelesen) wird. */
export function Warten({ children }: { children: ReactNode }) {
  const balken = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let max = 0;
    const zeige = () => {
      const jetzt = Math.min(1, sprechStand());
      // Nie rückwärts, außer es beginnt von vorn („Noch mal vorlesen“)
      max = jetzt < 0.1 && max > 0.2 ? jetzt : Math.max(max, jetzt);
      if (balken.current) balken.current.style.width = `${max * 100}%`;
    };
    // Nicht sofort: Beim Einblenden gilt noch der Stand des vorigen Textes.
    const t = window.setInterval(zeige, 150);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="pw-lock-text pw-warten">
      {children}
      <div className="pw-balken" aria-hidden="true"><div ref={balken} /></div>
    </div>
  );
}
