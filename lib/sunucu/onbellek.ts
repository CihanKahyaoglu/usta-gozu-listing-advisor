import "server-only";

export const ON_DAKIKA = 10 * 60 * 1000;
const EN_COK_KAYIT = 300;

interface Kayit { deger: unknown; zaman: number }
// globalThis: geliştirme sunucusu modülleri yeniden yüklese de önbellek tek kalsın.
const kok = globalThis as unknown as { __ustaOnbellek?: Map<string, Kayit>; __ustaSuren?: Map<string, Promise<unknown>> };
kok.__ustaOnbellek ??= new Map();
kok.__ustaSuren ??= new Map();
const kayitlar = kok.__ustaOnbellek, suren = kok.__ustaSuren;

export function oku<T>(anahtar: string): { deger: T; zaman: number } | null {
  const k = kayitlar.get(anahtar);
  if (!k) return null;
  if (Date.now() - k.zaman > ON_DAKIKA) { kayitlar.delete(anahtar); return null; }
  return k as { deger: T; zaman: number };
}
export function yaz<T>(anahtar: string, deger: T): { deger: T; zaman: number } {
  kayitlar.delete(anahtar);
  if (kayitlar.size >= EN_COK_KAYIT) kayitlar.delete(kayitlar.keys().next().value!);
  const k = { deger, zaman: Date.now() };
  kayitlar.set(anahtar, k);
  return k;
}
export function sil(onEk: string) {
  for (const a of kayitlar.keys()) if (a.startsWith(onEk)) kayitlar.delete(a);
}
/** Aynı anda gelen aynı istekler tek çağrıyı paylaşır. */
export function tekSefer<T>(anahtar: string, is: () => Promise<T>): Promise<T> {
  const v = suren.get(anahtar) as Promise<T> | undefined;
  if (v) return v;
  const p = is().finally(() => suren.delete(anahtar));
  suren.set(anahtar, p);
  return p;
}
