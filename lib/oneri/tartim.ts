import type { Araba, Ev, Ilan } from "../sema";
import { ayni, odaToplami, paraYaz, sade, sayiYaz } from "../bicim";
import { KRITIK_PARCA } from "../secenekler";
import { donanimSirasi } from "./donanim";

/** Adayın seçilen ilana göre bir farkı. puan > 0 avantaj, puan < 0 eksi. */
export interface Fark {
  puan: number;
  metin: string;
}

const EN_COK = 4;
const sinirla = (n: number) => Math.min(EN_COK, n);
/** Eşikler iki yönde de aynı: 1 yaş, %20 km, %10 m², 5 bina yaşı. */
const esikli = (fark: number, esik: number) => Math.abs(fark) >= esik;

const parcaYuku = (p: string[], normal: number, kritik: number) =>
  p.reduce((t, x) => t + (KRITIK_PARCA.test(sade(x)) ? kritik : normal), 0);

/** Yalnız iki ilanda da bilinen hasar bilgileri karşılaştırılır. Pozitif: aday daha temiz. */
function hasarFarki(s: Araba, a: Araba): number | null {
  let fark = 0, bilinen = 0;
  if (s.boyaliParcalar && a.boyaliParcalar) {
    bilinen++; fark += parcaYuku(s.boyaliParcalar, 0.5, 1.5) - parcaYuku(a.boyaliParcalar, 0.5, 1.5);
  }
  if (s.degisenParcalar && a.degisenParcalar) {
    bilinen++; fark += parcaYuku(s.degisenParcalar, 1, 3) - parcaYuku(a.degisenParcalar, 1, 3);
  }
  if (s.tramerTutari !== null && a.tramerTutari !== null && s.fiyat && a.fiyat) {
    bilinen++; fark += (s.tramerTutari / s.fiyat - a.tramerTutari / a.fiyat) * 15;
  }
  if (s.agirHasarKayitli !== null && a.agirHasarKayitli !== null) {
    bilinen++; fark += (Number(s.agirHasarKayitli) - Number(a.agirHasarKayitli)) * 5;
  }
  return bilinen ? fark : null;
}

function arabaFarklari(s: Araba, a: Araba): Fark[] {
  const f: Fark[] = [];
  if (s.yil !== null && a.yil !== null && esikli(a.yil - s.yil, 1)) {
    const d = a.yil - s.yil;
    f.push({ puan: Math.sign(d) * sinirla(Math.abs(d)), metin: `${Math.abs(d)} yaş daha ${d > 0 ? "yeni" : "eski"}` });
  }
  if (s.km !== null && a.km !== null) {
    const d = s.km - a.km;
    // Oran, büyük olan km'ye göre: iki yön eşit tartılsın.
    const oran = Math.max(s.km, a.km) === 0 ? 0 : d / Math.max(s.km, a.km);
    if (esikli(oran, 0.2)) f.push({ puan: oran * 5, metin: `${sayiYaz(Math.abs(d))} km daha ${d > 0 ? "az" : "çok"} yol yapmış` });
  } else if (s.km !== null) f.push({ puan: -1, metin: "Kilometresi belirtilmemiş" });

  const h = hasarFarki(s, a);
  if (h !== null && esikli(h, 0.5))
    f.push({ puan: Math.sign(h) * sinirla(Math.abs(h)), metin: h > 0 ? "Hasar geçmişi daha temiz" : "Hasar geçmişi daha yüklü" });
  const bilinmeyen =
    Number(s.boyaliParcalar !== null && a.boyaliParcalar === null) +
    Number(s.degisenParcalar !== null && a.degisenParcalar === null) +
    Number(s.tramerTutari !== null && a.tramerTutari === null);
  if (bilinmeyen) f.push({ puan: -0.5 * bilinmeyen, metin: "Boya, değişen veya tramer bilgisi eksik" });
  if (s.agirHasarKayitli !== null && a.agirHasarKayitli === null) f.push({ puan: -0.5, metin: "Ağır hasar kaydı olup olmadığı belirtilmemiş" });

  if (s.marka && a.marka && s.seri && a.seri && ayni(s.marka, a.marka) && ayni(s.seri, a.seri)) {
    const x = donanimSirasi(s.marka, s.seri, s.model), y = donanimSirasi(a.marka, a.seri, a.model);
    if (x !== null && y !== null && x !== y)
      f.push({ puan: Math.sign(y - x) * 1.5, metin: `Donanımı daha ${y > x ? "üst" : "alt"} seviyede (${a.model})` });
  }
  if (s.vites && a.vites) {
    const x = ayni(s.vites, "Manuel"), y = ayni(a.vites, "Manuel");
    if (x !== y) f.push(x ? { puan: 2, metin: `${a.vites} vites` } : { puan: -2, metin: "Manuel vites" });
  }
  if (s.garanti === true && a.garanti === false) f.push({ puan: -1, metin: "Garantisi yok" });
  return f;
}

function evFarklari(s: Ev, a: Ev): Fark[] {
  const f: Fark[] = [];
  if (s.netM2 && a.netM2) {
    const d = a.netM2 - s.netM2, oran = d / Math.min(s.netM2, a.netM2);
    if (esikli(oran, 0.1)) f.push({ puan: Math.sign(d) * sinirla(Math.abs(oran) * 10), metin: `Net ${sayiYaz(Math.abs(d))} m² daha ${d > 0 ? "geniş" : "dar"}` });
  } else if (s.netM2) f.push({ puan: -1, metin: "Net m² belirtilmemiş" });
  const x = odaToplami(s.odaSayisi), y = odaToplami(a.odaSayisi);
  if (x !== null && y !== null && esikli(y - x, 1))
    f.push({ puan: Math.sign(y - x) * sinirla(Math.abs(y - x) * 1.5), metin: `Oda sayısı ${s.odaSayisi} yerine ${a.odaSayisi}` });
  if (s.binaYasi !== null && a.binaYasi !== null) {
    const d = s.binaYasi - a.binaYasi;
    if (esikli(d, 5)) f.push({ puan: Math.sign(d) * sinirla(Math.abs(d) / 5), metin: `Bina ${Math.abs(d)} yaş daha ${d > 0 ? "yeni" : "eski"}` });
  } else if (s.binaYasi !== null) f.push({ puan: -1, metin: "Bina yaşı belirtilmemiş" });

  const varYok = (ad: "asansor" | "otopark" | "krediyeUygun", puan: number, var_: string, yok: string) => {
    if (s[ad] === null || a[ad] === null || s[ad] === a[ad]) return;
    f.push(a[ad] ? { puan, metin: var_ } : { puan: -puan, metin: yok });
  };
  varYok("asansor", 1, "Asansör var", "Asansör yok");
  varYok("otopark", 1, "Otopark var", "Otopark yok");
  if (s.islem === "satılık") varYok("krediyeUygun", 1.5, "Krediye uygun", "Krediye uygun değil");
  if (s.aidat !== null && a.aidat !== null && a.aidat - s.aidat >= 1000 && a.aidat >= s.aidat * 1.5)
    f.push({ puan: -1, metin: `Aidatı ${paraYaz(a.aidat - s.aidat)} daha yüksek` });
  return f;
}

export function farklariTart(secilen: Ilan, aday: Ilan): Fark[] {
  if (secilen.tur === "araba" && aday.tur === "araba") return arabaFarklari(secilen, aday);
  if (secilen.tur === "ev" && aday.tur === "ev") return evFarklari(secilen, aday);
  return [];
}
