// Wer schon vor der Freigabe auf das Richtige zeigt, soll nicht noch einmal neu ansetzen müssen.
// Verschwindet die Sperre unter der Maus, meldet React kein „Zeiger ist jetzt darüber“. Das holen wir hier nach.

let ort: { x: number; y: number } | null = null;
document.addEventListener('pointermove', (e) => { ort = e.pointerType === 'touch' ? null : { x: e.clientX, y: e.clientY }; }, true);
document.documentElement.addEventListener('pointerleave', () => { ort = null; });

/** Meldet dem Element unter der Maus (innerhalb von `bereich`), dass auf es gezeigt wird. */
export function zeigerNachholen(bereich: Element | null) {
  const el = ort && document.elementFromPoint(ort.x, ort.y);
  if (!ort || !el || !bereich?.contains(el)) return;
  const wo = { bubbles: true, clientX: ort.x, clientY: ort.y, relatedTarget: null };
  el.dispatchEvent(new PointerEvent('pointerover', { ...wo, pointerType: 'mouse', isPrimary: true }));
  el.dispatchEvent(new MouseEvent('mouseover', wo));
}
