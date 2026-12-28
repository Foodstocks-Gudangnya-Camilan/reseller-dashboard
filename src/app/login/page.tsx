import { loginAction } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-paper-raised p-7 shadow-[0_20px_60px_rgba(0,0,0,.15)]">
        <div className="mb-5 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-black/[.06] text-lg">📦</div>
          <div>
            <h1 className="text-[17px] font-semibold">Dashboard Reseller</h1>
            <p className="text-[11px] text-ink-faint">Foodstocks — Tim BD</p>
          </div>
        </div>
        <form action={loginAction} className="space-y-3">
          <input type="hidden" name="next" value={next ?? "/"} />
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-ink-soft">Passcode</label>
            <input type="password" name="code" required autoFocus className="input" />
          </div>
          {error && <p className="text-[12.5px] text-warn">Passcode salah, coba lagi.</p>}
          <button
            type="submit"
            className="w-full rounded-lg bg-accent px-4 py-2.5 text-[13px] font-semibold text-accent-ink hover:bg-accent-strong"
          >
            Masuk
          </button>
        </form>
      </div>
    </main>
  );
}
