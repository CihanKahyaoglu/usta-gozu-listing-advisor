import { type NextRequest, NextResponse } from "next/server";

/** Her sayfa için tek kullanımlık nonce ile içerik güvenlik politikası üretir. */
export function proxy(istek: NextRequest) {
  // Bozuk yüzde kodlaması (ör. %E0%A4%A) yönlendiricide 500'e yol açıyor.
  try { decodeURIComponent(istek.nextUrl.pathname); } catch { return new NextResponse("Geçersiz adres", { status: 400, headers: { "Content-Type": "text/plain; charset=utf-8" } }); }

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const gelistirme = process.env.NODE_ENV === "development";
  const politika = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${gelistirme ? " 'unsafe-eval'" : ""}`,
    gelistirme ? "style-src 'self' 'unsafe-inline'" : `style-src 'self' 'nonce-${nonce}'`,
    "style-src-attr 'unsafe-inline'",
    // İlan görselleri önceden bilinmeyen adreslerden gelebilir.
    "img-src 'self' data: https: http:",
    "font-src 'self'",
    `connect-src 'self'${gelistirme ? " ws:" : ""}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

  const basliklar = new Headers(istek.headers);
  basliklar.set("x-nonce", nonce);
  basliklar.set("Content-Security-Policy", politika);
  const yanit = NextResponse.next({ request: { headers: basliklar } });
  yanit.headers.set("Content-Security-Policy", politika);
  return yanit;
}

export const config = {
  matcher: [{
    source: "/((?!api|_next/static|_next/image|demo/|icon.svg).*)",
    missing: [{ type: "header", key: "next-router-prefetch" }, { type: "header", key: "purpose", value: "prefetch" }],
  }],
};
