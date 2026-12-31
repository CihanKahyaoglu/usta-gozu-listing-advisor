import { describe, expect, it } from "vitest";
import arabalar from "@/veri/araba.json";
import { cetvelKur } from "@/lib/cetvel";
import { enBenzer, ustSecenek, varsayilanEkButce } from "@/lib/oneri";
import { ORNEK } from "@/lib/ornek";
import { type Ilan, IlanSema } from "@/lib/sema";

const tl = (fiyat: number | null) => ({ fiyat, paraBirimi: "TL" as const });

describe("fiyat cetveli", () => {
  it("fiyata göre sıralar, farkı baktığın ilana göre verir", () => {
    const c = cetvelKur(tl(100), [{ ad: "Üst", ilan: tl(120) }, { ad: "Benzer", ilan: tl(80) }])!;
    expect(c.noktalar.map((n) => [n.ad, n.fark])).toEqual([["Benzer", -20], ["Baktığın ilan", 0], ["Üst", 20]]);
    expect(c.noktalar.map((n) => n.yer)).toEqual([6, 50, 94]);
  });
  it("fiyatı bilinmeyen ve para birimi farklı ilanı ölçeğe koymaz", () => {
    expect(cetvelKur(tl(null), [{ ad: "a", ilan: tl(1) }])).toBeNull();
    expect(cetvelKur(tl(100), [{ ad: "a", ilan: tl(null) }, { ad: "b", ilan: { fiyat: 5, paraBirimi: "USD" } }])).toBeNull();
  });
  it("aynı fiyatta ve sıfır fiyatta sayı dışı konum üretmez", () => {
    for (const f of [0, 100]) for (const n of cetvelKur(tl(f), [{ ad: "a", ilan: tl(f) }])!.noktalar) expect(Number.isFinite(n.yer)).toBe(true);
  });
  it("bütçe yakınsa çizilir, ölçeği bozacak kadar uzaksa çizilmez", () => {
    const a = [{ ad: "a", ilan: tl(120) }];
    expect(cetvelKur(tl(100), a, 110)!.sinirYeri).toBe(50);
    expect(cetvelKur(tl(100), a, 900)!.sinirYeri).toBeNull();
  });
});

it("ana sayfadaki örnek, öneri motorunun demo verideki sonucuyla aynı", () => {
  const ilanlar = arabalar.map((x) => IlanSema.parse(x)) as Ilan[];
  const s = ilanlar.find((i) => i.id === ORNEK.secilen.id)!;
  const b = enBenzer(s, ilanlar, { tur: "araba" })!;
  const u = ustSecenek(s, ilanlar, { tur: "araba" }, varsayilanEkButce(s), b.ilan.id)!;
  const al = (i: Ilan) => ({ id: i.id, baslik: i.baslik, fiyat: i.fiyat });
  expect({ secilen: al(s), benzer: { ...al(b.ilan), puan: Math.round(b.puan) }, ust: { ...al(u.ilan), kazanc: u.kazanc, kayip: u.kayip } }).toEqual(ORNEK);
});
