import type { Ilan } from "./sema";

export interface CetvelNoktasi { ad: string; fiyat: number; fark: number; yer: number; secilen: boolean }
export interface Cetvel { noktalar: CetvelNoktasi[]; secilenYer: number; sinirYeri: number | null }

type Girdi = { ad: string; ilan: Pick<Ilan, "fiyat" | "paraBirimi"> };

/**
 * İlanları tek bir fiyat ölçeğine yerleştirir (yer: 0-100). Fiyatı bilinmeyen ya da para birimi farklı ilan
 * aynı ölçekte gösterilemez. Karşılaştıracak ikinci ilan yoksa null.
 */
export function cetvelKur(secilen: Girdi["ilan"], adaylar: Girdi[], sinir?: number): Cetvel | null {
  const ana = secilen.fiyat;
  if (ana === null) return null;
  const uygun = adaylar.flatMap(({ ad, ilan }) =>
    ilan.fiyat !== null && (ilan.paraBirimi ?? "TL") === (secilen.paraBirimi ?? "TL") ? [{ ad, fiyat: ilan.fiyat, secilen: false }] : []);
  if (!uygun.length) return null;
  const hepsi = [{ ad: "Baktığın ilan", fiyat: ana, secilen: true }, ...uygun].sort((a, b) => a.fiyat - b.fiyat);
  const enAz = hepsi[0].fiyat, enCok = hepsi[hepsi.length - 1].fiyat;
  // Bütçe çok uzaktaysa ölçeği bozup fiyat farklarını görünmez kılmasın.
  const aralik = Math.max(enCok - enAz, ana * 0.02, 1);
  const sinirGoster = sinir !== undefined && (secilen.paraBirimi ?? "TL") === "TL" && sinir >= enAz - aralik && sinir <= enCok + aralik;
  const bas = Math.min(enAz, sinirGoster ? sinir : enAz), son = Math.max(enCok, sinirGoster ? sinir : enCok, bas + aralik);
  const yer = (f: number) => Math.round((6 + ((f - bas) / (son - bas)) * 88) * 10) / 10;
  return {
    noktalar: hepsi.map((n) => ({ ...n, fark: n.fiyat - ana, yer: yer(n.fiyat) })),
    secilenYer: yer(ana),
    sinirYeri: sinirGoster ? yer(sinir) : null,
  };
}
