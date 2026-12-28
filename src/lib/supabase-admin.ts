import { createClient } from "@supabase/supabase-js";

// Server-only client using the service role key — never import this from a
// "use client" component. All reads/writes go through Server Actions / Server
// Components, gated by the shared passcode in middleware, so RLS on the
// tables can stay at its default deny-all for the anon role.
export function supabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Supabase belum dikonfigurasi — set SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di environment variables."
    );
  }
  return createClient(url, key, { auth: { persistSession: false } });
}
