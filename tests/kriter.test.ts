import { describe, expect, it } from "vitest";
import { eksikKriterler, gevsetmeler, urldenOku, urlyeYaz, uyum, uyuyorMu } from "@/lib/kriter";
import { karsilastir } from "@/lib/alanlar";
import type { Kriterler } from "@/lib/sema";
import { araba, ev } from "./yardim";

describe("kriterler", () => {
  it("zorunluları bulur", () => {
    expect(eksikKriterler({})).toEqual(["tur", "fiyatMax"]);
    expect(eksikKriterler({ tur: "ev" })).toEqual(["islem", "il", "fiyatMax"]);
    expect(eksikKriterler({ tur: "araba", fiyatMax: 1 })).toEqual([]);
  });
  it("URL'ye yazılıp aynen okunur", () => {
    const k: Kriterler = { tur: "ev", islem: "satılık", il: "İzmir", fiyatMax: 5_000_000, asansor: true, odaSayisi: "3+1", kat: "8+" };
    expect(urldenOku(new URLSearchParams(urlyeYaz(k)))).toEqual(k);
  });
  it("bozuk URL değerini atar", () => {
    expect(urldenOku(new URLSearchParams("tur=gemi&fiyatMax=abc&yilMin=-4&il=Bursa"))).toEqual({ il: "Bursa" });
  });
  it("Türkçe harf farkına takılmaz", () => {
    expect(uyuyorMu(araba("a"), { il: "istanbul", marka: "FIAT" })).toBe(true);
  });
  it("bilinmeyen alan kriteri karşılamış sayılmaz", () => {
    const a = araba("a", { agirHasarKayitli: null });
    expect(uyum(a, { agirHasarsiz: true })).toBe("bilinmiyor");
    expect(uyuyorMu(a, { agirHasarsiz: true })).toBe(false);
    expect(uyuyorMu(a, { agirHasarsiz: true, eksikDahil: true })).toBe(true);
  });
  it("gevşetme sayıları gerçek sonuçla tutar", () => {
    const havuz = [araba("a", { yakit: "Dizel" }), araba("b", { yakit: "Dizel" }), araba("c", { fiyat: 1_300_000 })];
    const g = gevsetmeler(havuz, { tur: "araba", fiyatMax: 1_100_000, yakit: "Benzin" });
    expect(g.length).toBe(2);
    for (const x of g) expect(havuz.filter((i) => uyuyorMu(i, x.kriterler)).length).toBe(x.adet);
    expect(g[0].adet).toBe(2);
  });
  it("karşılaştırma tablosu iyi olanı işaretler, bilinmeyende hüküm vermez", () => {
    const t = karsilastir(ev("s"), ev("a", { netM2: 120, binaYasi: null, fiyat: 5_500_000 }));
    const al = (ad: string) => t.find((x) => x.ad === ad)!;
    expect(al("netM2").iyi).toBe("aday");
    expect(al("fiyat").iyi).toBe("secilen");
    expect(al("binaYasi")).toMatchObject({ iyi: null, aday: "Belirtilmemiş", farkli: true });
  });
});
