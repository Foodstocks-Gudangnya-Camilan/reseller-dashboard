import { supabaseAdmin } from "@/lib/supabase-admin";
import { jubelioLogin, searchJubelioCustomers, type JubelioCustomer } from "@/lib/jubelio";
import { AppTopbar, Card, Empty, LinkButton } from "@/components/ui";
import { confirmMatchAction, unmatchAction, runSyncAction } from "./actions";
import type { Reseller } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function cariParamName(resellerId: string) {
  return `cari_${resellerId}`;
}

export default async function JubelioSyncPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const { synced, skipped, seen, error } = params;

  const sb = supabaseAdmin();
  const { data: resellersData, error: resellersError } = await sb
    .from("resellers")
    .select("id, name, jubelio_customer_id, jubelio_customer_name")
    .order("name", { ascending: true });
  if (resellersError) throw resellersError;
  const resellers = (resellersData ?? []) as Pick<
    Reseller,
    "id" | "name" | "jubelio_customer_id" | "jubelio_customer_name"
  >[];

  const matched = resellers.filter((r) => r.jubelio_customer_name);
  const unmatched = resellers.filter((r) => !r.jubelio_customer_name);

  let jubelioError: string | null = null;
  const candidatesByReseller = new Map<string, JubelioCustomer[]>();

  if (unmatched.length > 0) {
    try {
      const token = await jubelioLogin();
      const results = await Promise.all(
        unmatched.map((r) => {
          const query = params[cariParamName(r.id)]?.trim() || r.name;
          return searchJubelioCustomers(token, query).then((candidates) => [r.id, candidates] as const);
        })
      );
      for (const [id, candidates] of results) candidatesByReseller.set(id, candidates);
    } catch (e) {
      jubelioError = e instanceof Error ? e.message : "Gagal menghubungi Jubelio";
    }
  }

  return (
    <>
      <AppTopbar
        icon="🔄"
        title="Sinkronisasi Jubelio"
        subtitle="Cocokkan reseller ke customer Jubelio, lalu sync order + produk"
        actions={<LinkButton href="/resellers">← Daftar Reseller</LinkButton>}
      />

      {error && (
        <Card className="mb-4 border-warn-soft bg-warn-soft text-warn">
          <p className="text-[13px]">{decodeURIComponent(error)}</p>
        </Card>
      )}
      {synced !== undefined && (
        <Card className="mb-4 border-good-soft bg-good-soft text-good">
          <p className="text-[13px]">
            Sync selesai: <strong>{synced}</strong> order baru ditambahkan, <strong>{skipped}</strong> order dilewati
            (customer belum di-matching), dari {seen} order yang dicek.
          </p>
        </Card>
      )}
      {jubelioError && (
        <Card className="mb-4 border-warn-soft bg-warn-soft text-warn">
          <p className="text-[13px]">Tidak bisa menghubungi Jubelio: {jubelioError}</p>
        </Card>
      )}

      <Card className="mb-4">
        <h3 className="mb-1 text-[14.5px] font-semibold">Sync Order</h3>
        <p className="mb-3 text-[11.5px] text-ink-faint">
          Ambil order dari Jubelio untuk reseller yang sudah di-matching di bawah, lalu simpan sebagai order baru
          (order yang sudah pernah di-sync otomatis dilewati).
        </p>
        <form action={runSyncAction} className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1 block text-[11px] text-ink-faint">Ambil order sejak berapa hari lalu</label>
            <input type="number" name="days_back" defaultValue={90} min={1} className="input w-32" />
          </div>
          <button className="rounded-lg bg-accent px-4 py-2 text-[13px] font-semibold text-accent-ink hover:bg-accent-strong">
            Sync Sekarang
          </button>
        </form>
      </Card>

      <Card className="mb-4">
        <h3 className="mb-1 text-[14.5px] font-semibold">Reseller belum di-matching ({unmatched.length})</h3>
        <p className="mb-3 text-[11.5px] text-ink-faint">
          Dicari otomatis berdasarkan nama reseller. Kalau tidak ketemu atau salah, ubah kata kunci pencariannya.
        </p>
        {unmatched.length === 0 ? (
          <p className="text-[13px] text-ink-faint">Semua reseller sudah di-matching.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px]">
              <thead>
                <tr className="text-left text-[10.5px] font-bold uppercase tracking-wide text-ink-soft">
                  <th className="px-2 py-2">Reseller</th>
                  <th className="px-2 py-2">Cari di Jubelio</th>
                  <th className="px-2 py-2">Customer Jubelio</th>
                  <th className="px-2 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {unmatched.map((r) => {
                  const candidates = candidatesByReseller.get(r.id) ?? [];
                  const currentQuery = params[cariParamName(r.id)]?.trim() || r.name;
                  const suggestion = candidates.find(
                    (c) => c.contact_name.trim().toLowerCase() === r.name.trim().toLowerCase()
                  );
                  return (
                    <tr key={r.id} className="border-t border-border align-top">
                      <td className="px-2 py-2 font-medium">{r.name}</td>
                      <td className="px-2 py-2">
                        <form method="get" className="flex items-center gap-1.5">
                          {Object.entries(params)
                            .filter(([k]) => k !== cariParamName(r.id))
                            .map(([k, v]) => (
                              <input key={k} type="hidden" name={k} value={v ?? ""} />
                            ))}
                          <input
                            type="text"
                            name={cariParamName(r.id)}
                            defaultValue={currentQuery}
                            className="input w-40 text-[12px]"
                          />
                          <button
                            type="submit"
                            className="rounded-lg border border-border bg-paper-raised px-2.5 py-1.5 text-[12px] text-ink-soft hover:text-ink"
                          >
                            Cari
                          </button>
                        </form>
                      </td>
                      <td className="px-2 py-2">
                        {candidates.length === 0 ? (
                          <span className="text-[12px] text-ink-faint">Tidak ditemukan</span>
                        ) : (
                          <form action={confirmMatchAction} className="flex items-center gap-2">
                            <input type="hidden" name="reseller_id" value={r.id} />
                            <select
                              name="jubelio_customer"
                              className="input"
                              defaultValue={suggestion ? `${suggestion.contact_id}|${suggestion.contact_name}` : ""}
                            >
                              <option value="">— pilih customer —</option>
                              {candidates.map((c) => (
                                <option key={c.contact_id} value={`${c.contact_id}|${c.contact_name}`}>
                                  {c.contact_name}
                                  {suggestion?.contact_id === c.contact_id ? " (saran)" : ""}
                                </option>
                              ))}
                            </select>
                            <button
                              type="submit"
                              className="rounded-lg border border-border bg-paper-raised px-3 py-1.5 text-[12px] font-semibold text-ink-soft hover:text-ink"
                            >
                              Konfirmasi
                            </button>
                          </form>
                        )}
                      </td>
                      <td className="px-2 py-2" />
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card>
        <h3 className="mb-1 text-[14.5px] font-semibold">Reseller sudah di-matching ({matched.length})</h3>
        {matched.length === 0 ? (
          <Empty title="Belum ada yang di-matching" hint="Cocokkan reseller di atas dulu sebelum sync." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px]">
              <thead>
                <tr className="text-left text-[10.5px] font-bold uppercase tracking-wide text-ink-soft">
                  <th className="px-2 py-2">Reseller</th>
                  <th className="px-2 py-2">Customer Jubelio</th>
                  <th className="px-2 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {matched.map((r) => (
                  <tr key={r.id} className="border-t border-border">
                    <td className="px-2 py-2 font-medium">{r.name}</td>
                    <td className="px-2 py-2 text-ink-soft">{r.jubelio_customer_name}</td>
                    <td className="px-2 py-2">
                      <form action={unmatchAction}>
                        <input type="hidden" name="reseller_id" value={r.id} />
                        <button
                          type="submit"
                          className="rounded-lg border border-border bg-paper-raised px-3 py-1.5 text-[12px] font-semibold text-ink-soft hover:text-warn"
                        >
                          Lepas
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
