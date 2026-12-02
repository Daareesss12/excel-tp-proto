import { useEffect, useMemo, useRef, useState } from 'react';

const TYPE_LABEL = { teks: 'berisi teks', angka: 'berisi angka', nomor: 'nomor urut', kosong: 'kolom hasil, belum diisi' };
const keyOf = (c) => `${c.col}${c.row}`;

/**
 * Tabel bergaya lembar kerja. Pemilihan: klik huruf kolom (seluruh data kolom), klik sel,
 * seret mouse, Shift+klik, "Mode rentang" (untuk layar sentuh), atau tombol panah + Shift.
 * selected: [{ col, row }] (nomor baris Excel; baris 1 = judul). onChange(nextSelected).
 * result: 'ok' | 'review' | null, mewarnai sel terpilih setelah dicek.
 */
export default function InteractiveTable({ table, selected = [], onChange, result = null, disabled = false }) {
  const { columns, types, formats = [], rows } = table;
  const [hoverCol, setHoverCol] = useState(null);
  const [rangeMode, setRangeMode] = useState(false);
  const [focusCell, setFocusCell] = useState({ col: columns[0], row: 2 });
  const anchor = useRef(null);
  const dragging = useRef(false);
  const lastKey = useRef('');
  const wrapRef = useRef(null);
  const fmt = useMemo(() => new Intl.NumberFormat('id-ID'), []);
  const selectedKeys = useMemo(() => new Set(selected.map(keyOf)), [selected]);

  useEffect(() => {
    const end = () => {
      dragging.current = false;
    };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    return () => {
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
  }, []);

  const rect = (a, b) => {
    const [c1, c2] = [columns.indexOf(a.col), columns.indexOf(b.col)].sort((x, y) => x - y);
    const [r1, r2] = [a.row, b.row].sort((x, y) => x - y);
    const out = [];
    for (let c = c1; c <= c2; c++) for (let r = r1; r <= r2; r++) out.push({ col: columns[c], row: r });
    return out;
  };

  const selectColumn = (col) => {
    if (disabled) return;
    const cells = rect({ col, row: 2 }, { col, row: rows.length });
    const same = cells.length === selected.length && cells.every((c) => selectedKeys.has(keyOf(c)));
    anchor.current = { col, row: 2 };
    onChange(same ? [] : cells);
  };

  const pick = (cell, extend) => {
    if (disabled) return;
    setFocusCell(cell);
    if (extend && anchor.current) {
      onChange(rect(anchor.current, cell));
    } else {
      anchor.current = cell;
      onChange([cell]);
    }
  };

  const onPointerDown = (e, cell) => {
    if (disabled || e.pointerType !== 'mouse' || e.button !== 0 || e.shiftKey || rangeMode) return;
    dragging.current = true;
    lastKey.current = keyOf(cell);
    pick(cell, false);
  };

  const onPointerMove = (e) => {
    if (!dragging.current) return;
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-cell]');
    if (!el) return;
    const cell = { col: el.dataset.col, row: Number(el.dataset.row) };
    if (keyOf(cell) === lastKey.current) return;
    lastKey.current = keyOf(cell);
    onChange(rect(anchor.current, cell));
  };

  const onKeyDown = (e, cell) => {
    const moves = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
    if (moves[e.key]) {
      e.preventDefault();
      const ci = Math.min(columns.length - 1, Math.max(0, columns.indexOf(cell.col) + moves[e.key][0]));
      const next = { col: columns[ci], row: Math.min(rows.length, Math.max(1, cell.row + moves[e.key][1])) };
      if (e.shiftKey && !disabled) {
        if (!anchor.current) anchor.current = cell;
        onChange(rect(anchor.current, next));
      }
      setFocusCell(next);
      requestAnimationFrame(() => wrapRef.current?.querySelector(`[data-col="${next.col}"][data-row="${next.row}"]`)?.focus());
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick(cell, e.shiftKey || rangeMode);
    } else if (e.key === 'Escape' && !disabled) {
      onChange([]);
    }
  };

  const display = (v, ci, rowNo) => {
    if (v == null) return types[ci] === 'kosong' && rowNo > 1 ? 'belum diisi' : '';
    return typeof v === 'number' && formats[ci] === 'rupiah' ? fmt.format(v) : String(v);
  };

  const label = useMemo(() => {
    if (!selected.length) return 'belum ada';
    const ci = selected.map((c) => columns.indexOf(c.col));
    const rs = selected.map((c) => c.row);
    const a = { col: columns[Math.min(...ci)], row: Math.min(...rs) };
    const b = { col: columns[Math.max(...ci)], row: Math.max(...rs) };
    const box = rect(a, b).length === selected.length;
    const range = keyOf(a) === keyOf(b) ? keyOf(a) : `${keyOf(a)}:${keyOf(b)}`;
    return box ? `${range} (${selected.length} sel)` : `${selected.length} sel tersebar`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, columns]);

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="m-0 text-sm text-ink-soft" aria-live="polite">
          Pilihan: <strong className="text-ink">{label}</strong>
        </p>
        <div className="flex gap-2">
          <button type="button" className="btn btn-secondary btn-sm" aria-pressed={rangeMode} onClick={() => setRangeMode((m) => !m)} disabled={disabled}>
            Mode rentang: {rangeMode ? 'aktif' : 'mati'}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange([])} disabled={disabled || !selected.length}>
            Hapus pilihan
          </button>
        </div>
      </div>

      <div className="sheet-scroll" ref={wrapRef} onPointerMove={onPointerMove} onMouseLeave={() => setHoverCol(null)}>
        <table className="sheet-table" role="grid" aria-label="Tabel data studi kasus" style={{ userSelect: 'none' }}>
          <thead>
            <tr>
              <th className="sheet-corner" scope="col"><span className="sr-only">Nomor baris</span></th>
              {columns.map((col, ci) => (
                <th
                  key={col}
                  scope="col"
                  className="sheet-colhead"
                  data-hover={hoverCol === col ? 'true' : undefined}
                  onMouseEnter={() => setHoverCol(col)}
                >
                  <button
                    type="button"
                    className="sheet-colbtn"
                    disabled={disabled}
                    aria-label={`Pilih seluruh data kolom ${col} (${TYPE_LABEL[types[ci]]})`}
                    onClick={() => selectColumn(col)}
                    onFocus={() => setHoverCol(col)}
                    onBlur={() => setHoverCol(null)}
                  >
                    {col}
                  </button>
                  {hoverCol === col && <span className="col-tooltip" role="tooltip">Kolom {col} · {TYPE_LABEL[types[ci]]}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => {
              const rowNo = ri + 1;
              return (
                <tr key={rowNo}>
                  <th scope="row" className="sheet-rowhead">{rowNo}</th>
                  {columns.map((col, ci) => {
                    const cell = { col, row: rowNo };
                    const sel = selectedKeys.has(keyOf(cell));
                    const v = row[ci];
                    const cls = ['sheet-cell', typeof v === 'number' ? 'is-num' : '', rowNo === 1 ? 'is-head' : '', v == null && types[ci] === 'kosong' && rowNo > 1 ? 'is-pending' : '']
                      .filter(Boolean)
                      .join(' ');
                    return (
                      <td
                        key={col}
                        role="gridcell"
                        className={cls}
                        data-cell
                        data-col={col}
                        data-row={rowNo}
                        data-hover={hoverCol === col ? 'true' : undefined}
                        data-selected={sel ? 'true' : undefined}
                        data-result={sel && result ? result : undefined}
                        aria-selected={sel}
                        aria-disabled={disabled || undefined}
                        tabIndex={focusCell.col === col && focusCell.row === rowNo ? 0 : -1}
                        onPointerDown={(e) => onPointerDown(e, cell)}
                        onClick={(e) => pick(cell, e.shiftKey || rangeMode)}
                        onFocus={() => setFocusCell(cell)}
                        onKeyDown={(e) => onKeyDown(e, cell)}
                        onMouseEnter={() => setHoverCol(col)}
                      >
                        {display(v, ci, rowNo)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="field-help">
        Klik huruf kolom untuk memilih seluruh datanya, atau klik dan seret sel. Di layar sentuh, aktifkan Mode rentang lalu ketuk sel awal dan sel akhir.
      </p>
    </div>
  );
}
