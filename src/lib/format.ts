export function fmtRp(n: number): string {
  const sign = n < 0 ? "-" : "";
  return `${sign}Rp ${Math.abs(Math.round(n)).toLocaleString("id-ID")}`;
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
