export function fmtRp(n: number): string {
  const sign = n < 0 ? "-" : "";
  return `${sign}Rp ${Math.abs(Math.round(n)).toLocaleString("id-ID")}`;
}

// Compact form for chart axis ticks, e.g. "Rp 1,2jt", "Rp 500rb" — fmtRp's
// full form ("Rp 1.234.567") is too wide to repeat down a Y axis.
export function fmtRpCompact(n: number): string {
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(n);
  const trim = (v: number) => (Math.round(v * 10) / 10).toString().replace(".", ",");
  if (abs >= 1_000_000_000) return `${sign}Rp ${trim(abs / 1_000_000_000)}M`;
  if (abs >= 1_000_000) return `${sign}Rp ${trim(abs / 1_000_000)}jt`;
  if (abs >= 1_000) return `${sign}Rp ${trim(abs / 1_000)}rb`;
  return `${sign}Rp ${Math.round(abs)}`;
}

export function fmtDate(s: string | null | undefined): string {
  if (!s) return "-";
  try {
    const d = new Date(s.includes("T") ? s : `${s}T00:00:00`);
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return s;
  }
}

export const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export function monthKey(dateStr: string): string {
  return dateStr.slice(0, 7); // "YYYY-MM"
}

export function monthLabel(monthKeyStr: string): string {
  const [, m] = monthKeyStr.split("-");
  return MONTH_LABELS[Number(m) - 1] ?? monthKeyStr;
}
