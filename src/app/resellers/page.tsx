import Link from "next/link";
import { listResellerSummaries } from "@/lib/queries";
import { fmtRp, fmtDate } from "@/lib/format";
import { AppTopbar, Badge, Empty, LinkButton } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function ResellersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const all = await listResellerSummaries();
  const resellers = q ? all.filter((r) => r.name.toLowerCase().includes(q.toLowerCase())) : all;
  const sorted = [...resellers].sort((a, b) => b.totalOmset - a.totalOmset);

  return (
    <>
      <AppTopbar
        icon="👥"
        title="Daftar Reseller"
        subtitle={`${all.length} reseller tercatat`}
        actions={
          <>
            <LinkButton href="/">← Dashboard</LinkButton>
            <LinkButton href="/jubelio-sync">🔄 Sync Jubelio</LinkButton>
            <LinkButton href="/resellers/new" variant="primary">
              + Tambah Reseller
            </LinkButton>
          </>
        }
      />

      <form className="mb-4" method="get">
        <input
          type="text"
          name="q"
          defaultValue={q ?? ""}
          placeholder="Cari nama reseller..."
          className="input max-w-xs"
        />
      </form>

      {sorted.length === 0 ? (
        <Empty title="Belum ada reseller" hint='Klik "+ Tambah Reseller" untuk mulai.' />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-paper-raised shadow-[0_1px_2px_rgba(20,28,44,.06),0_8px_24px_rgba(20,28,44,.06)]">
          <table className="w-full text-[12.5px]">
            <thead>
              <tr className="bg-paper-sunken text-left text-[10.5px] font-bold uppercase tracking-wide text-ink-soft">
                <th className="px-3.5 py-2.5">Nama</th>
                <th className="px-3.5 py-2.5">Status</th>
                <th className="px-3.5 py-2.5">Total Omset</th>
                <th className="px-3.5 py-2.5">Bulan Aktif</th>
                <th className="px-3.5 py-2.5">Order Terakhir</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((r) => (
                <tr key={r.id} className="border-t border-border">
                  <td className="px-3.5 py-2.5">
                    <Link href={`/resellers/${r.id}`} className="font-semibold text-accent-strong hover:underline">
                      {r.name}
                    </Link>
                  </td>
                  <td className="px-3.5 py-2.5">
                    <Badge tone={r.status === "active" ? "good" : "neutral"}>
                      {r.status === "active" ? "Aktif" : "Tidak aktif"}
                    </Badge>
                  </td>
                  <td className="px-3.5 py-2.5 font-medium">{fmtRp(r.totalOmset)}</td>
                  <td className="px-3.5 py-2.5 text-ink-soft">{r.bulanAktif}</td>
                  <td className="px-3.5 py-2.5 text-ink-soft">{fmtDate(r.lastOrderDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
