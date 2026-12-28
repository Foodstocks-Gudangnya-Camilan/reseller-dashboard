"use client";

import { useState } from "react";

export default function OrderItemsFields() {
  const [rows, setRows] = useState([0]);
  const [nextId, setNextId] = useState(1);

  function addRow() {
    setRows((r) => [...r, nextId]);
    setNextId((n) => n + 1);
  }

  function removeRow(id: number) {
    setRows((r) => (r.length > 1 ? r.filter((rowId) => rowId !== id) : r));
  }

  return (
    <div>
      <label className="mb-1 block text-[12px] font-semibold text-ink-soft">Produk (opsional)</label>
      <div className="space-y-2">
        {rows.map((id) => (
          <div key={id} className="flex gap-2">
            <input type="text" name="product_name" placeholder="Nama produk" className="input flex-1" />
            <input type="number" name="qty" placeholder="Qty" min={1} step={1} className="input w-24" />
            <button
              type="button"
              onClick={() => removeRow(id)}
              className="rounded-lg border border-border px-3 text-ink-faint hover:text-warn"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      <button type="button" onClick={addRow} className="mt-2 text-[12px] font-semibold text-accent-strong hover:underline">
        + Tambah baris produk
      </button>
    </div>
  );
}
