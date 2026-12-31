import type { Ilan, Kriterler } from "../sema";
import { alanlar, deger } from "../alanlar";
import { fiyatYaz, sayiYaz } from "../bicim";
import { farkHesapla, ustFarklari } from "./farklar";
import { farklariTart } from "./tartim";

export interface KodOzeti {
  secilen: string[];
  benzer: string[] | null;
  ust: string[] | null;
}

const ONEMLI: Record<Ilan["tur"], string[]> = {
  araba: ["km", "boyaliParcalar", "degisenParcalar", "tramerTutari", "agirHasarKayitli"],
  ev: ["netM2", "binaYasi", "isitma", "aidat", "bulunduguKat"],
};

/** Yapay zekâ olmadan, yalnız ilan verisinden üretilen sade özet. */
export function kodOzeti(secilen: Ilan, benzer: Ilan | null, ust: Ilan | null, k: Kriterler): KodOzeti {
  const s: string[] = [];
  if (secilen.tur === "araba") {
    s.push([secilen.yil && `${secilen.yil} model`, secilen.km !== null && `${sayiYaz(secilen.km)} km`, fiyatYaz(secilen)].filter(Boolean).join(", "));
    const b = secilen.boyaliParcalar?.length, d = secilen.degisenParcalar?.length;
    if (b !== undefined && d !== undefined)
      s.push(b + d === 0 ? "İlana göre boyası ve değişeni yok" : `İlana göre ${b ? `${b} boyalı` : "boyalı yok"}, ${d ? `${d} değişen` : "değişen yok"}`);
    if (secilen.agirHasarKayitli) s.push("Ağır hasar kaydı var");
  } else {
    s.push([secilen.odaSayisi, secilen.netM2 && `net ${sayiYaz(secilen.netM2)} m²`, secilen.binaYasi !== null && `bina yaşı ${secilen.binaYasi}`, fiyatYaz(secilen)].filter(Boolean).join(", "));
    if (secilen.krediyeUygun === false && secilen.islem === "satılık") s.push("Krediye uygun değil");
  }
  const eksik = alanlar(secilen.tur).filter((a) => ONEMLI[secilen.tur].includes(a.ad) && deger(secilen, a.ad) === null);
  if (eksik.length) s.push(`Satıcıya sor: ${eksik.map((a) => a.etiket.toLocaleLowerCase("tr-TR")).join(", ")}`);

  const satirlar = (aday: Ilan, farklar: ReturnType<typeof farkHesapla>) => {
    const sayisal = Object.values(farklar).filter((f) => f.fark !== 0).map((f) => f.metin);
    // Sayıya dökülmeyen farklar (vites, donanım, asansör...) tartımdan gelir.
    const diger = farklariTart(secilen, aday).map((f) => f.metin).filter((m) => /vites|donanım|asansör|otopark|kredi|garanti|belirtilmemiş|eksik/i.test(m));
    const hepsi = [...sayisal, ...diger];
    return hepsi.length ? hepsi : ["Sayısal alanlarda fark görünmüyor"];
  };
  return {
    secilen: s,
    benzer: benzer && satirlar(benzer, farkHesapla(secilen, benzer)),
    ust: ust && satirlar(ust, ustFarklari(secilen, ust, k)),
  };
}
