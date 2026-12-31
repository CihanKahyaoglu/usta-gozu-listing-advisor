import type { Araba, Ev, Ilan, Tur } from "./sema";
import { BELIRTILMEMIS, fiyatYaz, odaToplami, paraYaz, sayiYaz, tarihYaz } from "./bicim";
import * as S from "./secenekler";

export type AlanTipi = "sayi" | "para" | "yil" | "metin" | "evet" | "parca" | "tarih" | "url";
export interface Alan {
  ad: string;
  etiket: string;
  grup: string;
  tip: AlanTipi;
  birim?: string;
  secenekler?: string[];
  /** true ise yalnız listedeki değerler geçerli */
  kapali?: boolean;
  /** Karşılaştırmada hangi yön alıcı için iyi */
  iyi?: "az" | "cok" | "evet" | "hayir";
  /** İlan metninde bu alanın yazılış biçimleri (kodla ayıklama için) */
  adlar?: string[];
}

const ortakBas: Alan[] = [
  { ad: "fiyat", etiket: "Fiyat", grup: "İlan", tip: "para", iyi: "az" },
  { ad: "paraBirimi", etiket: "Para birimi", grup: "İlan", tip: "metin", secenekler: ["TL", "USD", "EUR", "GBP"], kapali: true },
  { ad: "ilanTarihi", etiket: "İlan tarihi", grup: "İlan", tip: "tarih" },
  { ad: "saticiTipi", etiket: "Satıcı tipi", grup: "İlan", tip: "metin", secenekler: ["Sahibinden", "Galeriden", "Yetkili Bayiden", "Emlak Ofisinden", "İnşaat Firmasından"], adlar: ["kimden"] },
  { ad: "il", etiket: "İl", grup: "Konum", tip: "metin", secenekler: S.ILLER },
  { ad: "ilce", etiket: "İlçe", grup: "Konum", tip: "metin", adlar: ["ilce"] },
  { ad: "mahalle", etiket: "Mahalle", grup: "Konum", tip: "metin" },
];

export const ARABA_ALANLARI: Alan[] = [
  ...ortakBas,
  { ad: "marka", etiket: "Marka", grup: "Araç", tip: "metin", secenekler: Object.keys(S.SERILER) },
  { ad: "seri", etiket: "Seri", grup: "Araç", tip: "metin" },
  { ad: "model", etiket: "Model", grup: "Araç", tip: "metin" },
  { ad: "yil", etiket: "Yıl", grup: "Araç", tip: "yil", iyi: "cok", adlar: ["model yili"] },
  { ad: "km", etiket: "Kilometre", grup: "Araç", tip: "sayi", birim: "km", iyi: "az", adlar: ["km"] },
  { ad: "durum", etiket: "Durum", grup: "Araç", tip: "metin", secenekler: ["sıfır", "ikinci el"], kapali: true, adlar: ["arac durumu"] },
  { ad: "kasaTipi", etiket: "Kasa tipi", grup: "Araç", tip: "metin", secenekler: S.KASALAR },
  { ad: "renk", etiket: "Renk", grup: "Araç", tip: "metin" },
  { ad: "yakit", etiket: "Yakıt", grup: "Motor ve aktarma", tip: "metin", secenekler: S.YAKITLAR, adlar: ["yakit tipi"] },
  { ad: "vites", etiket: "Vites", grup: "Motor ve aktarma", tip: "metin", secenekler: S.VITESLER, adlar: ["vites tipi"] },
  { ad: "motorHacmi", etiket: "Motor hacmi", grup: "Motor ve aktarma", tip: "metin" },
  { ad: "motorGucu", etiket: "Motor gücü", grup: "Motor ve aktarma", tip: "metin" },
  { ad: "cekis", etiket: "Çekiş", grup: "Motor ve aktarma", tip: "metin" },
  { ad: "boyaliParcalar", etiket: "Boyalı parçalar", grup: "Hasar geçmişi", tip: "parca", secenekler: S.PARCALAR, iyi: "az", adlar: ["boyali"] },
  { ad: "degisenParcalar", etiket: "Değişen parçalar", grup: "Hasar geçmişi", tip: "parca", secenekler: S.PARCALAR, iyi: "az", adlar: ["degisen"] },
  { ad: "tramerTutari", etiket: "Tramer tutarı", grup: "Hasar geçmişi", tip: "para", iyi: "az", adlar: ["tramer", "tramer kaydi"] },
  { ad: "agirHasarKayitli", etiket: "Ağır hasar kayıtlı", grup: "Hasar geçmişi", tip: "evet", iyi: "hayir" },
  { ad: "garanti", etiket: "Garanti", grup: "Satış koşulları", tip: "evet", iyi: "evet" },
  { ad: "takas", etiket: "Takas", grup: "Satış koşulları", tip: "evet", adlar: ["takasli"] },
];

export const EV_ALANLARI: Alan[] = [
  ...ortakBas,
  { ad: "islem", etiket: "Satılık / kiralık", grup: "Konut", tip: "metin", secenekler: ["satılık", "kiralık"], kapali: true },
  { ad: "konutTipi", etiket: "Konut tipi", grup: "Konut", tip: "metin", secenekler: S.KONUT_TIPLERI, adlar: ["emlak tipi"] },
  { ad: "netM2", etiket: "Net m²", grup: "Konut", tip: "sayi", birim: "m²", iyi: "cok", adlar: ["m2 (net)", "net m2"] },
  { ad: "brutM2", etiket: "Brüt m²", grup: "Konut", tip: "sayi", birim: "m²", adlar: ["m2 (brut)", "brut m2"] },
  { ad: "odaSayisi", etiket: "Oda sayısı", grup: "Konut", tip: "metin", secenekler: S.ODALAR, iyi: "cok" },
  { ad: "banyoSayisi", etiket: "Banyo sayısı", grup: "Konut", tip: "sayi", iyi: "cok" },
  { ad: "balkon", etiket: "Balkon", grup: "Konut", tip: "evet", iyi: "evet" },
  { ad: "cephe", etiket: "Cephe", grup: "Konut", tip: "metin" },
  { ad: "esyali", etiket: "Eşyalı", grup: "Konut", tip: "evet" },
  { ad: "isitma", etiket: "Isıtma", grup: "Konut", tip: "metin", secenekler: S.ISITMALAR },
  { ad: "binaYasi", etiket: "Bina yaşı", grup: "Bina", tip: "yil", iyi: "az" },
  { ad: "durum", etiket: "Durum", grup: "Bina", tip: "metin", secenekler: ["sıfır", "ikinci el"], kapali: true, adlar: ["yapinin durumu"] },
  { ad: "bulunduguKat", etiket: "Bulunduğu kat", grup: "Bina", tip: "metin" },
  { ad: "katSayisi", etiket: "Kat sayısı", grup: "Bina", tip: "sayi" },
  { ad: "asansor", etiket: "Asansör", grup: "Bina", tip: "evet", iyi: "evet" },
  { ad: "otopark", etiket: "Otopark", grup: "Bina", tip: "evet", iyi: "evet" },
  { ad: "siteIcinde", etiket: "Site içinde", grup: "Bina", tip: "evet", adlar: ["site icerisinde"] },
  { ad: "aidat", etiket: "Aidat", grup: "Masraf ve tapu", tip: "para", iyi: "az", adlar: ["aidat (tl)"] },
  { ad: "depozito", etiket: "Depozito", grup: "Masraf ve tapu", tip: "para", iyi: "az", adlar: ["depozito (tl)"] },
  { ad: "tapuDurumu", etiket: "Tapu durumu", grup: "Masraf ve tapu", tip: "metin" },
  { ad: "krediyeUygun", etiket: "Krediye uygun", grup: "Masraf ve tapu", tip: "evet", iyi: "evet" },
];

export const alanlar = (tur: Tur) => (tur === "araba" ? ARABA_ALANLARI : EV_ALANLARI);
export const deger = (i: Ilan, ad: string): unknown => (i as unknown as Record<string, unknown>)[ad] ?? null;

export function degerYaz(i: Ilan, a: Alan): string {
  const d = deger(i, a.ad);
  if (d === null) return BELIRTILMEMIS;
  if (a.ad === "fiyat") return fiyatYaz(i);
  switch (a.tip) {
    case "para": return paraYaz(d as number, i.paraBirimi ?? "TL");
    case "sayi": return a.birim ? `${sayiYaz(d as number)} ${a.birim}` : sayiYaz(d as number);
    case "evet": return d ? "Evet" : "Hayır";
    case "parca": return (d as string[]).length ? (d as string[]).join(", ") : "Yok";
    case "tarih": return tarihYaz(d as string);
    default: return String(d);
  }
}

export interface Satir {
  ad: string;
  etiket: string;
  grup: string;
  secilen: string;
  aday: string;
  farkli: boolean;
  iyi: "secilen" | "aday" | null;
}

function olc(i: Ilan, a: Alan): number | null {
  const d = deger(i, a.ad);
  if (d === null) return null;
  if (a.tip === "evet") return d ? 1 : 0;
  if (a.tip === "parca") return (d as string[]).length;
  if (a.ad === "odaSayisi") return odaToplami(d as string);
  return typeof d === "number" ? d : null;
}

/** İki ilanın yan yana satırları. Bilinmeyen alanda "daha iyi" hükmü verilmez. */
export function karsilastir(secilen: Araba | Ev, aday: Araba | Ev): Satir[] {
  const paraAyni = secilen.paraBirimi === aday.paraBirimi;
  return alanlar(secilen.tur).map((a) => {
    const s = degerYaz(secilen, a), d = degerYaz(aday, a);
    let iyi: Satir["iyi"] = null;
    if (a.iyi && !(a.tip === "para" && !paraAyni)) {
      const x = olc(secilen, a), y = olc(aday, a);
      if (x !== null && y !== null && x !== y) {
        const cokIyi = a.iyi === "cok" || a.iyi === "evet";
        iyi = y > x === cokIyi ? "aday" : "secilen";
      }
    }
    return { ad: a.ad, etiket: a.etiket, grup: a.grup, secilen: s, aday: d, farkli: s !== d, iyi };
  });
}
