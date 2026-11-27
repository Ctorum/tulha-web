"use client";

import { useRef, useState } from "react";

/** 1 -> "1", 1.5 -> "1,5". Display and edit text share this so focus never reshuffles the digits. */
export function fmtQty(n: number) {
  return String(n).replace(".", ",");
}

/**
 * Número tocável do stepper. Aceita vírgula ou ponto, até 2 casas.
 * Aplica no blur ou Enter; Escape desfaz; vazio volta ao valor anterior.
 */
export function QtyField({
  value,
  onCommit,
  label,
  unit,
  min = 0,
}: {
  value: number;
  onCommit: (n: number) => void;
  label: string;
  unit?: string;
  min?: number;
}) {
  const [text, setText] = useState<string | null>(null);
  const cancelled = useRef(false);

  function finish() {
    const raw = text?.trim();
    setText(null);
    if (cancelled.current) {
      cancelled.current = false;
      return;
    }
    if (!raw) return;
    const n = Number(raw.replace(",", "."));
    if (!Number.isFinite(n)) return;
    const v = Math.max(min, Math.round(n * 100) / 100);
    if (v !== value) onCommit(v);
  }

  return (
    <span className="stepper-value">
      <input
        className="qty-input"
        inputMode="decimal"
        enterKeyHint="done"
        autoComplete="off"
        aria-label={label}
        value={text ?? fmtQty(value)}
        onFocus={(e) => {
          const el = e.currentTarget;
          setText(fmtQty(value));
          requestAnimationFrame(() => el.select());
        }}
        onChange={(e) => {
          if (/^\d{0,6}([.,]\d{0,2})?$/.test(e.target.value)) setText(e.target.value);
        }}
        onBlur={finish}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            e.currentTarget.blur();
          } else if (e.key === "Escape") {
            // inside the sheet, Escape would also close the dialog; only undo the edit
            e.preventDefault();
            e.stopPropagation();
            cancelled.current = true;
            e.currentTarget.blur();
          }
        }}
      />
      {unit && <small>{unit}</small>}
    </span>
  );
}
