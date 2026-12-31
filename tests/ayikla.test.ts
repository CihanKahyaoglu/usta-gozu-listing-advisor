import { describe, expect, it } from "vitest";
import { aiYanitiniTemizle, kisiselTemizle, kodlaAyikla } from "@/lib/ai/ayikla-kod";

const ARABA = `Sahibinden temiz Egea
875.000 TL
İstanbul / Kadıköy / Göztepe Mah.
İlan No\t1234567890
İlan Tarihi\t12 Aralık 2026
Marka\tFiat
Seri\tEgea
Model\t1.4 Fire Easy
Yıl\t2019
Yakıt Tipi\tBenzin & LPG
Vites\tManuel
Araç Durumu\tİkinci El
KM\t98.500
Kasa Tipi\tSedan
Motor Hacmi\t1301 - 1600 cm3
Ağır Hasar Kayıtlı\tHayır
Boyalı Parçalar
Sağ Ön Kapı
Motor Kaputu
Açıklama
Dosta gider. Ara: 0532 123 45 67
İlan Sahibi: Ayşe Y.`;

describe("kodla ayıklama", () => {
  const { taslak: t } = kodlaAyikla(ARABA);
  it("etiketli alanları okur", () => {
    expect(t).toMatchObject({
      tur: "araba", baslik: "Sahibinden temiz Egea", fiyat: 875_000, paraBirimi: "TL", il: "İstanbul", ilce: "Kadıköy", mahalle: "Göztepe",
      ilanTarihi: "2026-12-12", marka: "Fiat", yil: 2019, km: 98_500, durum: "ikinci el", yakit: "LPG & Benzin",
      motorHacmi: "1301 - 1600 cm3", agirHasarKayitli: false, boyaliParcalar: ["Sağ Ön Kapı", "Motor Kaputu"],
    });
  });
  it("metinde olmayan alan null kalır", () => {
    for (const a of ["degisenParcalar", "tramerTutari", "garanti", "takas", "renk", "motorGucu"]) expect(t[a], a).toBeNull();
  });
  it("telefon ve satıcı adını almaz", () => {
    expect(JSON.stringify(t)).not.toMatch(/0532|123 45 67|Ayşe/);
    expect(t.aciklama).toContain("Dosta gider");
  });
  it("aralık yazan bina yaşını tahmin etmez, not düşer", () => {
    const r = kodlaAyikla("Eryaman ferah daire\nEmlak Tipi: Satılık Daire\nm² (Net): 105\nm² (Brüt): 125\nOda Sayısı: 3+1\nBina Yaşı: 5-10 arası\nOtopark: Kapalı Otopark\nBalkon: Var\nAsansör: Yok\nAidat (TL): 1.250");
    expect(r.taslak).toMatchObject({ tur: "ev", islem: "satılık", konutTipi: "Daire", netM2: 105, brutM2: 125, odaSayisi: "3+1", binaYasi: null, otopark: true, balkon: true, asansor: false, aidat: 1250, krediyeUygun: null });
    expect(r.notlar[0]).toContain("5-10 arası");
  });
  it("fiyat ve ilan numarasını telefon sanmaz", () => {
    expect(kisiselTemizle("1.250.000 TL, ilan 1234567890, 85.000 km")).toBe("1.250.000 TL, ilan 1234567890, 85.000 km");
    expect(kisiselTemizle("+90 532 123 45 67 / 0(212) 555 44 33")).not.toMatch(/\d{3}/);
  });
});

describe("yapay zekâ ayıklamasını doğrulama", () => {
  it("metinde geçmeyen sayıyı ve bozuk alanı null yapar", () => {
    const r = aiYanitiniTemizle({ tur: "araba", baslik: "Egea", fiyat: 875000, km: 85000, yil: 2018, durum: "yepyeni", garanti: "belki", telefon: "0532" }, "Egea 875.000 TL, 85 bin km'de, 2019");
    expect(r.taslak).toMatchObject({ fiyat: 875_000, km: 85_000, yil: null, durum: null, garanti: null });
    expect(r.taslak).not.toHaveProperty("telefon");
    expect(r.notlar).toHaveLength(1);
  });
});
