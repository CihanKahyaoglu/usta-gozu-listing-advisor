import type { Ilan } from "./sema";

const tamsayi = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
export const BELIRTILMEMIS = "Belirtilmemiş";

export const sayiYaz = (n: number) => tamsayi.format(n);
export const paraYaz = (n: number, birim: string | null = "TL") => `${tamsayi.format(n)} ${birim ?? ""}`.trim();
export const fiyatYaz = (i: Pick<Ilan, "fiyat" | "paraBirimi">) =>
  i.fiyat === null ? "Fiyat belirtilmemiş" : paraYaz(i.fiyat, i.paraBirimi);

export function tarihYaz(t: string) {
  const [y, a, g] = t.split("-");
  return `${g}.${a}.${y}`;
}
export const saatYaz = (ms: number) =>
  new Date(ms).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });

export const konumYaz = (i: Pick<Ilan, "il" | "ilce" | "mahalle">) =>
  [i.il, i.ilce, i.mahalle].filter(Boolean).join(" / ") || "Konum belirtilmemiş";

/** Büyük/küçük harf ve Türkçe karakter farkını yok sayan karşılaştırma anahtarı. */
export const sade = (s: string) =>
  s
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
export const ayni = (a: string, b: string) => sade(a) === sade(b);

/** Fiyat iki ilanda da aynı para biriminde biliniyorsa çifti verir. */
export function ortakFiyat(a: Ilan, b: Ilan): [number, number] | null {
  if (a.fiyat === null || b.fiyat === null || a.paraBirimi !== b.paraBirimi) return null;
  return [a.fiyat, b.fiyat];
}

/** "3+1" -> 4, "Stüdyo (1+0)" -> 1 */
export function odaToplami(s: string | null): number | null {
  const m = s?.match(/(\d+(?:[.,]5)?)\s*\+\s*(\d+)/);
  return m ? Number(m[1].replace(",", ".")) + Number(m[2]) : null;
}

/** Giriş ve altı 0 sayılır; çatı katı gibi sayısı belli olmayanlar null. */
export function katNo(s: string | null): number | null {
  if (s === null) return null;
  const t = sade(s);
  if (/giris|zemin|bahce|bodrum|kot/.test(t)) return 0;
  const m = t.match(/^(-?\d+)(\.? ?kat)?$/);
  return m ? Math.max(0, Number(m[1])) : null;
}
