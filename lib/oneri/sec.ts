import type { Ilan, Kriterler } from "../sema";
import { uyuyorMu } from "../kriter";
import { ortakFiyat } from "../bicim";
import { benzerlik } from "./benzerlik";
import { farklariTart } from "./tartim";

export const EN_AZ_BENZERLIK = 50;
/** Üst seçenek de aynı kulvarda kalsın diye aranan alt sınır. */
export const UST_EN_AZ_BENZERLIK = 40;
export const VARSAYILAN_EK_ORAN = 0.1;

export interface BenzerSonuc { ilan: Ilan; puan: number; kapsam: number }
export interface UstSonuc {
  ilan: Ilan;
  puan: number;
  fiyatFarki: number;
  /** Kullanıcının üst fiyat sınırını ne kadar aşıyor; aşmıyorsa 0 */
  butceAsimi: number;
  kazanc: string[];
  kayip: string[];
}

export const varsayilanEkButce = (secilen: Ilan) => Math.round((secilen.fiyat ?? 0) * VARSAYILAN_EK_ORAN);

export function enBenzer(secilen: Ilan, adaylar: Ilan[], k: Kriterler): BenzerSonuc | null {
  let iyi: BenzerSonuc | null = null;
  for (const ilan of adaylar) {
    if (ilan.id === secilen.id || !uyuyorMu(ilan, k)) continue;
    const b = benzerlik(secilen, ilan);
    if (!b || b.puan < EN_AZ_BENZERLIK) continue;
    // Puan eşitse bilgisi daha tam olan kazanır.
    if (!iyi || b.puan > iyi.puan || (b.puan === iyi.puan && b.kapsam > iyi.kapsam)) iyi = { ilan, ...b };
  }
  return iyi;
}

export function ustSecenek(
  secilen: Ilan, adaylar: Ilan[], k: Kriterler, ekButce: number, benzerId: string | null,
): UstSonuc | null {
  const { fiyatMax, ...fiyatSiz } = k;
  let iyi: (UstSonuc & { sira: number }) | null = null;

  for (const ilan of adaylar) {
    if (ilan.id === secilen.id || ilan.id === benzerId) continue;
    if (ilan.tur === "araba" && ilan.agirHasarKayitli === true) continue;
    const f = ortakFiyat(secilen, ilan);
    if (!f) continue;
    const fiyatFarki = f[1] - f[0];
    if (fiyatFarki <= 0 || fiyatFarki > ekButce) continue;
    if (!uyuyorMu(ilan, fiyatSiz)) continue;
    const b = benzerlik(secilen, ilan);
    if (!b || b.puan < UST_EN_AZ_BENZERLIK) continue;

    const farklar = farklariTart(secilen, ilan).sort((x, y) => Math.abs(y.puan) - Math.abs(x.puan));
    const arti = farklar.filter((x) => x.puan > 0), eksi = farklar.filter((x) => x.puan < 0);
    const topla = (l: typeof farklar) => l.reduce((t, x) => t + Math.abs(x.puan), 0);
    const net = topla(arti) - topla(eksi);
    // Eleme kuralı: avantaj yoksa ya da eksiler avantajı götürüyorsa önerme.
    if (!arti.length || net <= 0) continue;

    // Net avantaj belirler; benzerlik (0-4) yakın sonuçlarda aynı kulvarda kalanı öne alır.
    const sira = net + b.puan / 25;
    if (!iyi || sira > iyi.sira || (sira === iyi.sira && fiyatFarki < iyi.fiyatFarki))
      iyi = {
        ilan, puan: b.puan, fiyatFarki, sira,
        butceAsimi: fiyatMax !== undefined && ilan.paraBirimi === "TL" ? Math.max(0, f[1] - fiyatMax) : 0,
        kazanc: arti.map((x) => x.metin), kayip: eksi.map((x) => x.metin),
      };
  }
  if (!iyi) return null;
  const { sira: _sira, ...sonuc } = iyi;
  return sonuc;
}
