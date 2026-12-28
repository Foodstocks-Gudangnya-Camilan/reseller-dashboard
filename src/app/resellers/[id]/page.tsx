import { notFound } from "next/navigation";
import { getResellerDetail } from "@/lib/queries";
import { fmtRp, fmtDate, monthKey, monthLabel } from "@/lib/format";
import { AppTopbar, Badge, Empty, LinkButton, Section } from "@/components/ui";
import LineChart from "@/components/LineChart";
import { PrintButton } from "@/components/PrintButton";
import { updateResellerAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function ResellerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const detail = await getResellerDetail(id);
  if (!detail) notFound();

  const { reseller, orders } = detail;
  const totalOmset = orders.reduce((sum, o) => sum + Number(o.amount), 0);

  const revenueByMonth = new Map<string, number>();
  for (const o of orders) {
    const key = monthKey(o.order_date);
    revenueByMonth.set(key, (revenueByMonth.get(key) ?? 0) + Number(o.amount));
  }
  const monthKeys = [...revenueByMonth.keys()].sort();
  const chartPoints = monthKeys.map((k) => ({ label: monthLabel(k), value: revenueByMonth.get(k) ?? 0 }));

  const updateAction = updateResellerAction.bind(null, id);

  return (
    <>
      <AppTopbar
        icon="🏪"
        title={reseller.name}
        subtitle={`Total omset ${fmtRp(totalOmset)}`}
        actions={
          <>
            <LinkButton href="/resellers" className="print:hidden">
              ← Daftar Reseller
            </LinkButton>
            <LinkButton href={`/resellers/${id}/orders/new`} variant="primary" className="print:hidden">
              + Tambah Order
            </LinkButton>
            <PrintButton />
          </>
        }
      />

      <p className="mb-4 hidden text-[11px] text-ink-faint print:block">
        Dicetak {new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
      </p>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1 print:hidden">
          <Section title="Info Reseller">
            <form action={updateAction} className="space-y-3">
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-ink-soft">Nama *</label>
                <input type="text" name="name" required defaultValue={reseller.name} className="input" />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-ink-soft">No. HP</label>
                <input type="text" name="phone" defaultValue={reseller.phone ?? ""} className="input" />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-ink-soft">Status</label>
                <select name="status" defaultValue={reseller.status} className="input">
                  <option value="active">Aktif</option>
                  <option value="inactive">Tidak aktif</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-ink-soft">Catatan</label>
                <textarea name="notes" defaultValue={reseller.notes ?? ""} className="input min-h-[80px] resize-y" />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-accent px-4 py-2.5 text-[13px] font-semibold text-accent-ink hover:bg-accent-strong"
              >
                Simpan Perubahan
              </button>
            </form>
          </Section>
        </div>

        <div className="lg:col-span-2 print:col-span-3">
          <Section title="Tren Omset Bulanan">
            {chartPoints.length === 0 ? (
              <p className="text-[12.5px] text-ink-faint">Belum ada order tercatat.</p>
            ) : (
              <LineChart points={chartPoints} formatValue={(v) => fmtRp(v)} />
            )}
          </Section>

          <Section title="Histori Order" hint={`${orders.length} order tercatat`}>
            {orders.length === 0 ? (
              <Empty title="Belum ada order" hint='Klik "+ Tambah Order" untuk mencatat pembelian pertama.' />
            ) : (
              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full text-[12.5px]">
                  <thead>
                    <tr className="bg-paper-sunken text-left text-[10.5px] font-bold uppercase tracking-wide text-ink-soft">
                      <th className="px-3 py-2">Tanggal</th>
                      <th className="px-3 py-2">Jumlah</th>
                      <th className="px-3 py-2">Produk</th>
                      <th className="px-3 py-2">Catatan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id} className="border-t border-border">
                        <td className="px-3 py-2">{fmtDate(o.order_date)}</td>
                        <td className="px-3 py-2 font-medium">{fmtRp(Number(o.amount))}</td>
                        <td className="px-3 py-2">
                          {o.items.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {o.items.map((item) => (
                                <Badge key={item.id}>
                                  {item.product_name} ×{item.qty}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <span className="text-ink-faint">-</span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-ink-soft">{o.note ?? "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Section>
        </div>
      </div>
    </>
  );
}
