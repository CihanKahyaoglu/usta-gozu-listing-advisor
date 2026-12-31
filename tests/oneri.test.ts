import { describe, expect, it } from "vitest";
import { benzerlik, enBenzer, farkHesapla, kodOzeti, ustFarklari, ustSecenek, varsayilanEkButce } from "@/lib/oneri";
import { araba, ev } from "./yardim";

const K = { tur: "araba", fiyatMax: 1_200_000 } as const;
const KE = { tur: "ev", islem: "satılık", il: "Ankara", fiyatMax: 6_000_000 } as const;

describe("benzerlik puanı", () => {
  it("aynı ilan 100, bütün alanlar biliniyorsa kapsam 100", () => {
    expect(benzerlik(araba("a"), araba("b"))).toEqual({ puan: 100, kapsam: 100 });
    expect(benzerlik(ev("a"), ev("b"))).toEqual({ puan: 100, kapsam: 100 });
  });
  it("simetriktir", () => {
    const a = araba("a"), b = araba("b", { yil: 2016, km: 160_000, fiyat: 700_000, vites: "Otomatik", tramerTutari: 0 });
    expect(benzerlik(a, b)).toEqual(benzerlik(b, a));
  });
  it("marka tutmazsa 35 puanın tamamı gider", () => {
    expect(benzerlik(araba("a"), araba("b", { marka: "Ford" }))?.puan).toBe(65);
  });
  it("semt tutmazsa yalnız mahalle payı gider, il farklıysa konumun tamamı", () => {
    expect(benzerlik(ev("a"), ev("b", { mahalle: "Bahçelievler" }))?.puan).toBe(90);
    expect(benzerlik(ev("a"), ev("b", { il: "İzmir" }))?.puan).toBe(70);
  });
  it("null alan hesaptan çıkar, kalan ağırlık 100'e oranlanır", () => {
    expect(benzerlik(araba("a"), araba("b", { km: null }))).toEqual({ puan: 100, kapsam: 85 });
    // Marka farkı 35 kaybettirir; km (15) çıkınca 50/85
    expect(benzerlik(araba("a", { km: null }), araba("b", { marka: "Ford" }))?.puan).toBe(58.8);
  });
  it("evde de null alanın ağırlığı kalan alanlara oranlanır", () => {
    expect(benzerlik(ev("a"), ev("b", { netM2: null, binaYasi: null }))).toEqual({ puan: 100, kapsam: 70 });
    // Mahalle 10 kaybettirir; net m² (20) çıkınca 70/80
    expect(benzerlik(ev("a", { netM2: null }), ev("b", { mahalle: "Bahçelievler" }))).toEqual({ puan: 87.5, kapsam: 80 });
  });
  it("satılık ile kiralık, araba ile ev karşılaştırılmaz", () => {
    expect(benzerlik(ev("a"), ev("b", { islem: "kiralık" }))).toBeNull();
    expect(benzerlik(ev("a"), ev("b", { islem: null }))).toBeNull();
    expect(benzerlik(araba("a"), ev("b"))).toBeNull();
  });
  it("para birimi farklıysa fiyat hesaba girmez", () => {
    expect(benzerlik(araba("a"), araba("b", { paraBirimi: "EUR", fiyat: 20_000 }))).toEqual({ puan: 100, kapsam: 85 });
  });
});

describe("en benzer ilan", () => {
  const s = araba("s");
  it("en yüksek puanlıyı seçer, kendisini seçmez", () => {
    const r = enBenzer(s, [s, araba("uzak", { yil: 2012, km: 240_000 }), araba("yakin", { km: 105_000 })], K);
    expect(r?.ilan.id).toBe("yakin");
  });
  it("kriter dışındakini almaz", () => {
    expect(enBenzer(s, [araba("pahali", { fiyat: 1_250_000 })], K)).toBeNull();
    expect(enBenzer(s, [araba("a", { yakit: "Dizel" })], { ...K, yakit: "Benzin" })).toBeNull();
  });
  it("50 puanın altında öneri yok", () => {
    const uzak = araba("u", { marka: "BMW", yil: 2008, km: 300_000, fiyat: 400_000 });
    expect(benzerlik(s, uzak)!.puan).toBeLessThan(50);
    expect(enBenzer(s, [uzak], K)).toBeNull();
  });
});

describe("en benzer ev", () => {
  const s = ev("s");
  it("birebir aynı görünse de kiralık, satılığa benzer gösterilmez", () => {
    expect(enBenzer(s, [ev("k", { islem: "kiralık" })], { tur: "ev" })).toBeNull();
  });
  it("50 puanın altında ya da yalnız kendisi varken sonuç yok", () => {
    const uzak = ev("u", { il: "İzmir", netM2: 220, odaSayisi: "6+1", fiyat: 15_000_000, binaYasi: 0 });
    expect(benzerlik(s, uzak)!.puan).toBeLessThan(50);
    expect(enBenzer(s, [s, uzak], { tur: "ev" })).toBeNull();
  });
});

describe("biraz daha ekle ilanı", () => {
  const s = araba("s");
  const sec = (a: ReturnType<typeof araba>[], ek = 100_000, k: object = K, benzer: string | null = null) => ustSecenek(s, a, k, ek, benzer);

  it("varsayılan ek bütçe %10", () => expect(varsayilanEkButce(s)).toBe(100_000));
  it("fiyatı yüksek ve ek bütçe içinde olmalı", () => {
    const iyi = { yil: 2022, km: 50_000 };
    expect(sec([araba("ucuz", { ...iyi, fiyat: 990_000 })])).toBeNull();
    expect(sec([araba("ayni", iyi)])).toBeNull();
    expect(sec([araba("cok", { ...iyi, fiyat: 1_100_001 })])).toBeNull();
    expect(sec([araba("tam", { ...iyi, fiyat: 1_100_000 })])?.fiyatFarki).toBe(100_000);
  });
  it("ek bütçe değişince seçim değişir", () => {
    const l = [araba("az", { fiyat: 1_040_000, yil: 2021 }), araba("cok", { fiyat: 1_090_000, yil: 2023, km: 40_000 })];
    expect(sec(l, 100_000)?.ilan.id).toBe("cok");
    expect(sec(l, 50_000)?.ilan.id).toBe("az");
    expect(sec(l, 10_000)).toBeNull();
  });
  it("varsayılan %10 sınırı bir lira aşılınca aday düşer", () => {
    const a = (fiyat: number) => sec([araba("a", { fiyat, yil: 2022 })], varsayilanEkButce(s));
    expect(a(1_100_000)?.fiyatFarki).toBe(100_000);
    expect(a(1_100_001)).toBeNull();
  });
  it("üst fiyat aşılabilir ve aşım yazılır, diğer kriterler aşılamaz", () => {
    const a = araba("a", { fiyat: 1_080_000, yil: 2022 });
    expect(sec([a], 100_000, { tur: "araba", fiyatMax: 1_050_000 })?.butceAsimi).toBe(30_000);
    expect(sec([a], 100_000, { tur: "araba", fiyatMax: 1_050_000, yilMax: 2021 })).toBeNull();
    expect(ustFarklari(s, a, { fiyatMax: 1_050_000 }).butceAsimi.metin).toBe("Bütçeni 30.000 TL aşıyor");
  });
  it.each([
    ["1 yaş yeni", { yil: 2021 }],
    ["%20 az km", { km: 80_000 }],
    ["temiz hasar", { boyaliParcalar: [], degisenParcalar: [], tramerTutari: 0 }],
    ["üst donanım", { model: "1.4 Fire Lounge" }],
    ["otomatik vites", { vites: "Otomatik" }],
  ])("tek başına yeterli avantaj: %s", (_, x) => {
    expect(sec([araba("a", { fiyat: 1_050_000, ...x })])?.kazanc).toHaveLength(1);
  });
  it("anlamlı avantaj yoksa önermez", () => {
    expect(sec([araba("a", { fiyat: 1_050_000, km: 85_000 })])).toBeNull();
  });
  it("eksileri avantajını götüren ilanı eler", () => {
    expect(sec([araba("a", { fiyat: 1_050_000, yil: 2021, km: 190_000 })])).toBeNull();
    expect(sec([araba("b", { fiyat: 1_050_000, yil: 2021, degisenParcalar: ["Ön Tampon", "Tavan"] })])).toBeNull();
  });
  it("ağır hasar kayıtlı hiçbir zaman önerilmez", () => {
    expect(sec([araba("a", { fiyat: 1_050_000, yil: 2025, km: 1_000, agirHasarKayitli: true })])).toBeNull();
  });
  it("en benzer ile aynı ilan olmaz", () => {
    expect(sec([araba("a", { fiyat: 1_050_000, yil: 2022 })], 100_000, K, "a")).toBeNull();
  });
  it("aday yoksa null", () => expect(sec([])).toBeNull());
  it("seçilenin fiyatı bilinmiyorsa önermez", () => {
    expect(ustSecenek(araba("s", { fiyat: null }), [araba("a", { yil: 2024 })], K, 100_000, null)).toBeNull();
  });
});

describe("ev üst seçenek", () => {
  const s = ev("s");
  const sec = (x: object) => ustSecenek(s, [ev("a", { fiyat: 5_300_000, ...x })], KE, 500_000, null);
  it.each([
    ["%10 fazla net", { netM2: 110 }], ["ek oda", { odaSayisi: "4+1" }], ["5 yaş yeni", { binaYasi: 15 }],
    ["asansör", { asansor: true }], ["otopark", { otopark: true }],
  ])("avantaj: %s", (_, x) => expect(sec(x)?.ilan.id).toBe("a"));
  it("eşik altı yetmez", () => {
    expect(sec({ netM2: 109 })).toBeNull();
    expect(sec({ binaYasi: 16 })).toBeNull();
  });
  it("kiralık, satılığa önerilmez", () => {
    expect(ustSecenek(s, [ev("a", { islem: "kiralık", fiyat: 5_100_000, netM2: 150 })], { tur: "ev" }, 500_000, null)).toBeNull();
  });
  it("krediye uygunluk satılıkta avantajdır", () => {
    const u = ustSecenek(ev("s", { krediyeUygun: false }), [ev("a", { fiyat: 5_100_000 })], KE, 500_000, null);
    expect(u?.kazanc).toEqual(["Krediye uygun"]);
  });
});

describe("farklar ve kod özeti", () => {
  it("yönü ve sayıyı doğru yazar", () => {
    const f = farkHesapla(araba("s"), araba("a", { fiyat: 1_050_000, yil: 2022, km: 60_000 }));
    expect(f.fiyat).toEqual({ fark: 50_000, yuzde: 5, metin: "50.000 TL daha pahalı" });
    expect(f.yil.metin).toBe("2 yaş daha yeni");
    expect(f.km.metin).toBe("40.000 km daha az yol yapmış");
  });
  it("bilinmeyen alandan fark üretmez", () => {
    expect(farkHesapla(araba("s"), araba("a", { km: null })).km).toBeUndefined();
  });
  it("aday yoksa özet uydurmaz, eksik alanı sordurur", () => {
    const o = kodOzeti(araba("s", { tramerTutari: null }), null, null, K);
    expect(o.benzer).toBeNull();
    expect(o.ust).toBeNull();
    expect(o.secilen.join()).toContain("Satıcıya sor: tramer tutarı");
  });
});
