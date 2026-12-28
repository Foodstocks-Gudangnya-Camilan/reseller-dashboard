import { getDashboardSummary } from "@/lib/queries";
import { fmtRp } from "@/lib/format";
import { AppTopbar, Card, LinkButton, StatTile } from "@/components/ui";
import LineChart from "@/components/LineChart";
import { logoutAction } from "./logout-action";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const summary = await getDashboardSummary();

  return (
    <>
      <AppTopbar
        icon="📦"
        title="Dashboard Reseller"
        subtitle="Ringkasan reseller & omset Foodstocks"
        actions={
          <>
            <LinkButton href="/jubelio-sync">🔄 Sync Jubelio</LinkButton>
            <LinkButton href="/resellers" variant="primary">
              👥 Daftar Reseller
            </LinkButton>
            <form action={logoutAction}>
              <button className="rounded-lg border border-border bg-paper-raised px-3 py-2 text-[12px] text-ink-soft hover:text-ink">
                Keluar
              </button>
            </form>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-4">
        <StatTile value={summary.totalReseller} label="Total reseller" />
        <StatTile value={summary.totalResellerAktifBulanIni} label="Aktif bulan ini" />
        <StatTile value={summary.resellerBaruBulanIni} label="Reseller baru bulan ini" />
        <StatTile value={fmtRp(summary.totalOmsetTahunIni)} label="Omset tahun ini" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <h3 className="mb-3 text-[14px] font-semibold">Tren Omset (12 bulan terakhir)</h3>
          <LineChart points={summary.monthlyRevenue} formatValue={(v) => fmtRp(v)} />
        </Card>
        <Card>
          <h3 className="mb-3 text-[14px] font-semibold">Reseller Aktif per Bulan</h3>
          <LineChart points={summary.monthlyActiveResellers} />
        </Card>
      </div>
    </>
  );
}
