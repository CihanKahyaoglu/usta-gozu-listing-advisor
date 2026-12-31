import { describe, expect, it } from "vitest";
import arabaHam from "@/veri/araba.json";
import evHam from "@/veri/ev.json";
import { existsSync } from "node:fs";
import { IlanSema } from "@/lib/sema";
import { enBenzer, ustSecenek, varsayilanEkButce } from "@/lib/oneri";
import { ApiKaynak, donustur } from "@/lib/kaynak/api";

const hepsi = [...arabaHam, ...evHam].map((h) => IlanSema.parse(h));

describe("demo veri", () => {
  it("en az 60 araba ve 60 ev, kimlikler tekil, görseller yerinde", () => {
    expect(arabaHam.length).toBeGreaterThanOrEqual(60);
    expect(evHam.length).toBeGreaterThanOrEqual(60);
    expect(new Set(hepsi.map((i) => i.id)).size).toBe(hepsi.length);
    for (const i of hepsi) for (const g of i.gorseller) expect(existsSync(`public${g}`), g).toBe(true);
  });
  it("boyalı ve değişen aynı parçada çakışmaz", () => {
    for (const i of hepsi) if (i.tur === "araba" && i.boyaliParcalar && i.degisenParcalar)
      expect(i.boyaliParcalar.filter((p) => i.degisenParcalar!.includes(p))).toEqual([]);
  });
  it("motor her ilanda kurallara uyar ve çoğunda karşılaştırma çıkar", () => {
    let benzerVar = 0, ustVar = 0;
    for (const s of hepsi) {
      const k = s.tur === "ev" ? { tur: s.tur, islem: s.islem!, il: s.il! } : { tur: s.tur };
      const b = enBenzer(s, hepsi, k), ek = varsayilanEkButce(s);
      const u = ustSecenek(s, hepsi, k, ek, b?.ilan.id ?? null);
      if (b) { benzerVar++; expect(b.puan).toBeGreaterThanOrEqual(50); expect(b.ilan.id).not.toBe(s.id); }
      if (u) {
        ustVar++;
        expect(u.fiyatFarki).toBeGreaterThan(0);
        expect(u.fiyatFarki).toBeLessThanOrEqual(ek);
        expect(u.kazanc.length).toBeGreaterThan(0);
        expect(u.ilan.id).not.toBe(b?.ilan.id);
        if (u.ilan.tur === "araba") expect(u.ilan.agirHasarKayitli).not.toBe(true);
      }
    }
    expect(benzerVar / hepsi.length).toBeGreaterThan(0.9);
    expect(ustVar / hepsi.length).toBeGreaterThan(0.4);
    expect(ustVar).toBeLessThan(hepsi.length); // "bulamadım" durumu da görülebilsin
  });
});

describe("ApiKaynak", () => {
  it("ayar eksikse anlaşılır hata verir", async () => {
    await expect(new ApiKaynak().ara({ tur: "araba" })).rejects.toThrow("ILAN_API_ADRESI");
  });
  it("donustur eksik alanı null yapar, şemada olmayan satıcı bilgisini düşürür", () => {
    const i = donustur({ id: 7, tur: "araba", baslik: "Test", saticiAdi: "X", telefon: "0555" });
    expect(i).toMatchObject({ id: "7", km: null, fiyat: null });
    expect(i).not.toHaveProperty("telefon");
    expect(i).not.toHaveProperty("saticiAdi");
    expect(donustur({ id: 1 })).toBeNull();
  });
});
