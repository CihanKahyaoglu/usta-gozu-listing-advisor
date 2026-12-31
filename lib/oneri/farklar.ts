import type { Ilan, Kriterler } from "../sema";
import { odaToplami, ortakFiyat, paraYaz, sayiYaz } from "../bicim";

export interface SayiFarki {
  /** aday - seçilen */
  fark: number;
  yuzde: number | null;
  /** Adayın seçilene göre durumu, okunur biçimde */
  metin: string;
}
export type Farklar = Record<string, SayiFarki>;

/** Yüzdesi anlam taşımayan alanlar */
const YUZDESIZ = new Set(["yil", "binaYasi", "oda", "boyaliSayisi", "degisenSayisi"]);

/** Usta'ya giden ve ekranda kullanılan bütün fark sayıları buradan çıkar. */
export function farkHesapla(secilen: Ilan, aday: Ilan): Farklar {
  const s: Farklar = {};
  const ekle = (ad: string, a: number | null, b: number | null, yaz: (n: number) => string, cok: string, az: string, esit: string) => {
    if (a === null || b === null) return;
    const fark = b - a;
    s[ad] = {
      fark,
      yuzde: a > 0 && !YUZDESIZ.has(ad) ? Math.round((fark / a) * 1000) / 10 : null,
      metin: fark === 0 ? esit : `${yaz(Math.abs(fark))} ${fark > 0 ? cok : az}`,
    };
  };
  const f = ortakFiyat(secilen, aday);
  if (f) ekle("fiyat", f[0], f[1], (n) => paraYaz(n, secilen.paraBirimi), "daha pahalı", "daha ucuz", "Fiyatı aynı");

  if (secilen.tur === "araba" && aday.tur === "araba") {
    ekle("yil", secilen.yil, aday.yil, (n) => `${n} yaş`, "daha yeni", "daha eski", "Aynı yıl");
    ekle("km", secilen.km, aday.km, (n) => `${sayiYaz(n)} km`, "daha çok yol yapmış", "daha az yol yapmış", "Aynı km");
    ekle("boyaliSayisi", secilen.boyaliParcalar?.length ?? null, aday.boyaliParcalar?.length ?? null, (n) => `${n} boyalı parça`, "daha fazla", "daha az", "Boyalı parça sayısı aynı");
    ekle("degisenSayisi", secilen.degisenParcalar?.length ?? null, aday.degisenParcalar?.length ?? null, (n) => `${n} değişen parça`, "daha fazla", "daha az", "Değişen parça sayısı aynı");
    ekle("tramer", secilen.tramerTutari, aday.tramerTutari, (n) => `Tramer kaydı ${paraYaz(n)}`, "daha yüksek", "daha düşük", "Tramer tutarı aynı");
  }
  if (secilen.tur === "ev" && aday.tur === "ev") {
    ekle("netM2", secilen.netM2, aday.netM2, (n) => `Net ${sayiYaz(n)} m²`, "daha geniş", "daha dar", "Net alanı aynı");
    ekle("oda", odaToplami(secilen.odaSayisi), odaToplami(aday.odaSayisi), (n) => `${n} oda`, "daha fazla", "daha az", "Oda sayısı aynı");
    ekle("binaYasi", secilen.binaYasi, aday.binaYasi, (n) => `Bina ${n} yaş`, "daha eski", "daha yeni", "Bina yaşı aynı");
    ekle("aidat", secilen.aidat, aday.aidat, (n) => `Aidat ${paraYaz(n)}`, "daha yüksek", "daha düşük", "Aidat aynı");
    if (secilen.islem === "kiralık")
      ekle("depozito", secilen.depozito, aday.depozito, (n) => `Depozito ${paraYaz(n)}`, "daha yüksek", "daha düşük", "Depozito aynı");
  }
  return s;
}

/** Kullanıcının üst fiyatını aşan tutarı da fark listesine ekler. */
export function ustFarklari(secilen: Ilan, ust: Ilan, k: Kriterler): Farklar {
  const s = farkHesapla(secilen, ust);
  if (k.fiyatMax !== undefined && ust.fiyat !== null && ust.paraBirimi === "TL" && ust.fiyat > k.fiyatMax) {
    const fark = ust.fiyat - k.fiyatMax;
    s.butceAsimi = { fark, yuzde: Math.round((fark / k.fiyatMax) * 1000) / 10, metin: `Bütçeni ${paraYaz(fark)} aşıyor` };
  }
  return s;
}
