import "server-only";

/** Hata metninde geçebilecek anahtar ve belirteçleri gizler. */
export const gizle = (metin: string) =>
  metin
    .replace(/Bearer\s+\S+/gi, "Bearer [gizli]")
    .replace(/\b(sk|pk|key|gsk|xai|ghp|github_pat)[-_][A-Za-z0-9_*.-]{6,}/gi, "[gizli]")
    .replace(/[A-Za-z0-9_-]{32,}/g, "[gizli]");

/** Sunucu günlüğüne yalnız hata adını ve temizlenmiş kısa iletiyi yazar; istek nesnesi ve başlıklar yazılmaz. */
export function hataYaz(baslik: string, e: unknown) {
  const ileti = e instanceof Error ? `${e.name}: ${e.message}` : String(e);
  console.error(baslik, gizle(ileti).slice(0, 500));
}
