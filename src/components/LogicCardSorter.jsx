import { useLayoutEffect, useRef, useState } from 'react';

/**
 * Pengurut kartu langkah logika: drag-and-drop (desktop) + tombol Naik/Turun (sentuh & keyboard).
 * steps: case.logicSteps (urutan benar, hanya sebagai kamus id -> teks), order: array id sesuai susunan siswa.
 * result: { matches: boolean[] } | null; showWhy menampilkan alasan langkah pada posisi yang tepat.
 */
export default function LogicCardSorter({ steps, order, onChange, result = null, disabled = false, showWhy = false }) {
  const byId = Object.fromEntries(steps.map((s) => [s.id, s]));
  const [dragIdx, setDragIdx] = useState(null);
  const [overIdx, setOverIdx] = useState(null);
  const [announce, setAnnounce] = useState('');
  const listRef = useRef(null);
  const focusReq = useRef(null);

  const move = (from, to) => {
    if (disabled || to < 0 || to >= order.length || from === to) return null;
    const next = [...order];
    const [id] = next.splice(from, 1);
    next.splice(to, 0, id);
    onChange(next);
    setAnnounce(`${byId[id].text} dipindahkan ke posisi ${to + 1} dari ${order.length}.`);
    return id;
  };

  const moveBy = (i, d) => {
    const id = move(i, i + d);
    if (id) focusReq.current = { id, d };
  };

  // Menjaga fokus keyboard pada kartu yang baru dipindahkan.
  useLayoutEffect(() => {
    const req = focusReq.current;
    if (!req) return;
    focusReq.current = null;
    const card = listRef.current?.querySelector(`[data-step="${req.id}"]`);
    (card?.querySelector(`[data-dir="${req.d}"]:not(:disabled)`) || card?.querySelector('button:not(:disabled)'))?.focus();
  }, [order]);

  const endDrag = () => {
    setDragIdx(null);
    setOverIdx(null);
  };

  return (
    <div>
      <ol className="logic-list" ref={listRef} role="list" aria-label="Langkah logika. Urutkan dari langkah pertama sampai terakhir.">
        {order.map((id, i) => {
          const s = byId[id];
          const state = result ? (result.matches[i] ? 'ok' : 'review') : undefined;
          return (
            <li
              key={id}
              data-step={id}
              className="logic-card"
              draggable={!disabled}
              data-dragging={dragIdx === i ? 'true' : undefined}
              data-over={dragIdx !== null && overIdx === i && dragIdx !== i ? 'true' : undefined}
              data-state={state}
              onDragStart={(e) => {
                setDragIdx(i);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', id);
              }}
              onDragOver={(e) => {
                if (dragIdx === null) return;
                e.preventDefault();
                setOverIdx(i);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (dragIdx !== null) move(dragIdx, i);
                endDrag();
              }}
              onDragEnd={endDrag}
            >
              <span className="logic-num" aria-hidden="true">{i + 1}</span>
              <div className="logic-text">
                <p className="m-0">{s.text}</p>
                {state && (
                  <p className="m-0 mt-1 text-sm font-semibold">
                    {state === 'ok' ? '✓ Posisi tepat' : '! Posisi ini perlu ditinjau'}
                    {showWhy && state === 'ok' && <span className="font-normal"> — {s.why}</span>}
                  </p>
                )}
              </div>
              <div className="logic-actions">
                <button type="button" className="icon-btn" data-dir="-1" disabled={disabled || i === 0} aria-label={`Naikkan langkah: ${s.text}`} onClick={() => moveBy(i, -1)}>↑</button>
                <button type="button" className="icon-btn" data-dir="1" disabled={disabled || i === order.length - 1} aria-label={`Turunkan langkah: ${s.text}`} onClick={() => moveBy(i, 1)}>↓</button>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="field-help">Seret kartu atau gunakan tombol ↑ ↓ untuk mengurutkan.</p>
      <p className="sr-only" aria-live="polite">{announce}</p>
    </div>
  );
}
