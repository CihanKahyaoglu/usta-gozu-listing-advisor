import { ArabaSema, EvSema, type Araba, type Ev } from "@/lib/sema";

export const araba = (id: string, x: Partial<Araba> = {}): Araba =>
  ArabaSema.parse({
    id, tur: "araba", baslik: id, fiyat: 1_000_000, paraBirimi: "TL", il: "İstanbul", ilce: "Kadıköy",
    marka: "Fiat", seri: "Egea", model: "1.4 Fire Urban", yil: 2020, km: 100_000, durum: "ikinci el",
    yakit: "Benzin", vites: "Manuel", kasaTipi: "Sedan", boyaliParcalar: ["Sol Ön Kapı", "Sağ Ön Kapı"],
    degisenParcalar: ["Ön Tampon"], tramerTutari: 20_000, agirHasarKayitli: false, garanti: false, ...x,
  });

export const ev = (id: string, x: Partial<Ev> = {}): Ev =>
  EvSema.parse({
    id, tur: "ev", baslik: id, fiyat: 5_000_000, paraBirimi: "TL", il: "Ankara", ilce: "Çankaya", mahalle: "Ayrancı",
    islem: "satılık", konutTipi: "Daire", netM2: 100, odaSayisi: "3+1", binaYasi: 20, isitma: "Merkezi",
    asansor: false, otopark: false, krediyeUygun: true, balkon: true, esyali: false, siteIcinde: false, ...x,
  });
