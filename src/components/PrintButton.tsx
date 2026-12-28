"use client";

export function PrintButton({ label = "🖨️ Export PDF" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="print:hidden inline-flex items-center gap-1.5 rounded-lg border border-border bg-paper-raised px-4 py-2 text-[13px] font-semibold text-ink-soft transition-colors hover:text-ink"
    >
      {label}
    </button>
  );
}
