import { NextRequest, NextResponse } from "next/server";

// Gerbang seluruh dashboard di belakang satu passcode bersama tim BD, kecuali
// halaman /login sendiri. Lihat src/lib/dashboard-auth.ts untuk pola yang sama
// dipakai di Server Components/Actions.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/login")) return NextResponse.next();

  const session = req.cookies.get("rsl_session")?.value;
  const code = process.env.DASHBOARD_PASSCODE;
  const authorized = !!session && !!code && session === code;
  if (authorized) return NextResponse.next();

  const loginUrl = new URL("/login", req.url);
  loginUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
