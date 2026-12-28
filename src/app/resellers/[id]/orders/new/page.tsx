import { notFound } from "next/navigation";
import { getResellerDetail } from "@/lib/queries";
import { AppTopbar, LinkButton, Section } from "@/components/ui";
import OrderItemsFields from "@/components/OrderItemsFields";
import { createOrderAction } from "../actions";

export default async function NewOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const detail = await getResellerDetail(id);
  if (!detail) notFound();

  const action = createOrderAction.bind(null, id);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <>
      <AppTopbar
        icon="🧾"
        title={`Tambah Order — ${detail.reseller.name}`}
        actions={<LinkButton href={`/resellers/${id}`}>← Kembali</LinkButton>}
      />

      <Section title="Detail Order" hint="Produk & qty opsional — bisa dikosongkan dulu dan diisi bertahap.">
        <form action={action} className="max-w-md space-y-3">
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-ink-soft">Tanggal *</label>
            <input type="date" name="order_date" required defaultValue={today} className="input" />
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-ink-soft">Jumlah (Rp) *</label>
            <input type="number" name="amount" required min={1} step={1} className="input" />
          </div>
          <OrderItemsFields />
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-ink-soft">Catatan</label>
            <textarea name="note" className="input min-h-[70px] resize-y" />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-accent px-4 py-2.5 text-[13px] font-semibold text-accent-ink hover:bg-accent-strong"
          >
            Simpan Order
          </button>
        </form>
      </Section>
    </>
  );
}
