import { AppTopbar, LinkButton, Section } from "@/components/ui";
import { createResellerAction } from "../actions";

export default function NewResellerPage() {
  return (
    <>
      <AppTopbar icon="➕" title="Tambah Reseller" actions={<LinkButton href="/resellers">← Kembali</LinkButton>} />

      <Section title="Data Reseller">
        <form action={createResellerAction} className="max-w-md space-y-3">
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-ink-soft">Nama *</label>
            <input type="text" name="name" required autoFocus className="input" />
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-ink-soft">No. HP</label>
            <input type="text" name="phone" className="input" />
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-ink-soft">Status</label>
            <select name="status" defaultValue="active" className="input">
              <option value="active">Aktif</option>
              <option value="inactive">Tidak aktif</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-ink-soft">Catatan</label>
            <textarea name="notes" className="input min-h-[80px] resize-y" />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-accent px-4 py-2.5 text-[13px] font-semibold text-accent-ink hover:bg-accent-strong"
          >
            Simpan
          </button>
        </form>
      </Section>
    </>
  );
}
