import { cookies } from "next/headers";

// Satu passcode bersama untuk tim BD (bukan akun per-individu) — model trust
// tim kecil, cukup untuk menutup dashboard dari akses sembarang.
export async function isAuthed(): Promise<boolean> {
  const session = (await cookies()).get("rsl_session")?.value;
  const code = process.env.DASHBOARD_PASSCODE;
  return !!session && !!code && session === code;
}

export async function requireAuth(): Promise<void> {
  if (!(await isAuthed())) throw new Error("Unauthorized");
}
