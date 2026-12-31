import type { Araba, Ev, Ilan } from "../sema";
import { ayni, odaToplami, ortakFiyat } from "../bicim";

/** [ağırlık, 0-1 arası benzerlik]; null ise alan hesaptan çıkar. */
type Kalem = [agirlik: number, oran: number | null];

export interface Puan {
  /** 0-100 */
  puan: number;
  /** Puanın kaç ağırlık üzerinden hesaplandığı; 100 ise bütün alanlar biliniyor. */
  kapsam: number;
}

const kirp = (n: number) => Math.min(1, Math.max(0, n));
const esit = (a: string | null, b: string | null) => (a === null || b === null ? null : ayni(a, b) ? 1 : 0);
/** Fark `sinir` olunca benzerlik 0'a iner. */
const uzaklik = (a: number | null, b: number | null, sinir: number) =>
  a === null || b === null ? null : kirp(1 - Math.abs(a - b) / sinir);
const oransal = (a: number | null, b: number | null, sinir: number) => {
  if (a === null || b === null) return null;
  const buyuk = Math.max(a, b);
  return buyuk === 0 ? 1 : kirp(1 - Math.abs(a - b) / buyuk / sinir);
};
const evetHayir = (a: boolean | null, b: boolean | null) => (a === null || b === null ? null : a === b ? 1 : 0);

function topla(kalemler: Kalem[]): Puan | null {
  let agirlik = 0, toplam = 0;
  for (const [a, o] of kalemler) if (o !== null) { agirlik += a; toplam += a * o; }
  return agirlik === 0 ? null : { puan: Math.round((toplam / agirlik) * 1000) / 10, kapsam: Math.round(agirlik) };
}

/** Üst basamak farklıysa alt basamakların tutması anlam taşımaz (ör. başka markanın aynı adlı serisi). */
function basamakli(basamaklar: [number, string | null, string | null][]): Kalem[] {
  let koptu = false;
  return basamaklar.map(([agirlik, a, b]) => {
    const e = esit(a, b);
    if (e === null) return [agirlik, koptu ? 0 : null];
    const oran = koptu ? 0 : e;
    if (e === 0) koptu = true;
    return [agirlik, oran];
  });
}

const fiyatKalemi = (a: Ilan, b: Ilan): Kalem => {
  const f = ortakFiyat(a, b);
  return [15, f && oransal(f[0], f[1], 0.5)];
};

function arabaKalemleri(a: Araba, b: Araba): Kalem[] {
  return [
    ...basamakli([[15, a.marka, b.marka], [12, a.seri, b.seri], [8, a.model, b.model]]),
    [15, uzaklik(a.yil, b.yil, 10)],
    [15, uzaklik(a.km, b.km, 150_000)],
    fiyatKalemi(a, b),
    [5, esit(a.yakit, b.yakit)],
    [5, esit(a.vites, b.vites)],
    // Hasar durumu: toplam 10
    [2, uzaklik(a.boyaliParcalar?.length ?? null, b.boyaliParcalar?.length ?? null, 6)],
    [3, uzaklik(a.degisenParcalar?.length ?? null, b.degisenParcalar?.length ?? null, 4)],
    [2, oransal(a.tramerTutari, b.tramerTutari, 1)],
    [3, evetHayir(a.agirHasarKayitli, b.agirHasarKayitli)],
  ];
}

function evKalemleri(a: Ev, b: Ev): Kalem[] {
  const oa = odaToplami(a.odaSayisi), ob = odaToplami(b.odaSayisi);
  return [
    ...basamakli([[10, a.il, b.il], [10, a.ilce, b.ilce], [10, a.mahalle, b.mahalle]]),
    [20, oransal(a.netM2, b.netM2, 0.5)],
    [15, uzaklik(oa, ob, 2)],
    fiyatKalemi(a, b),
    [10, uzaklik(a.binaYasi, b.binaYasi, 20)],
    // Diğer özellikler: toplam 10
    [2, esit(a.konutTipi, b.konutTipi)],
    [2, esit(a.isitma, b.isitma)],
    [1, evetHayir(a.asansor, b.asansor)],
    [1, evetHayir(a.otopark, b.otopark)],
    [1, evetHayir(a.siteIcinde, b.siteIcinde)],
    [1, evetHayir(a.esyali, b.esyali)],
    [1, evetHayir(a.balkon, b.balkon)],
    [1, evetHayir(a.krediyeUygun, b.krediyeUygun)],
  ];
}

/** Karşılaştırılamayan çiftte null döner: farklı tür, satılık/kiralık karışımı veya ortak bilgi yok. */
export function benzerlik(a: Ilan, b: Ilan): Puan | null {
  if (a.tur === "araba" && b.tur === "araba") return topla(arabaKalemleri(a, b));
  if (a.tur === "ev" && b.tur === "ev") {
    if (a.islem === null || a.islem !== b.islem) return null;
    return topla(evKalemleri(a, b));
  }
  return null;
}
