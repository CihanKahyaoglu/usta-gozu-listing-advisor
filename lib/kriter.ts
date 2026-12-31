import type { Ilan, Kriterler } from "./sema";
import { KriterSema } from "./sema";
import { ayni, katNo, paraYaz, sayiYaz } from "./bicim";

/** true: uyuyor, false: uymuyor, null: ilanda bilgi yok */
type Sonuc = boolean | null;
interface Kural {
  anahtarlar: (keyof Kriterler)[];
  etiket: (k: Kriterler) => string;
  bak: (i: Ilan, k: Kriterler) => Sonuc;
  tur?: "araba" | "ev";
}

const aralik = (d: number | null, az?: number, cok?: number): Sonuc =>
  d === null ? null : (az === undefined || d >= az) && (cok === undefined || d <= cok);
const esit = (d: string | null, k?: string): Sonuc => (d === null ? null : ayni(d, k ?? ""));
const aralikYaz = (ad: string, az?: number, cok?: number, yaz: (n: number) => string = sayiYaz) =>
  az !== undefined && cok !== undefined ? `${ad} ${yaz(az)} – ${yaz(cok)}`
    : az !== undefined ? `${ad} en az ${yaz(az)}` : `${ad} en çok ${yaz(cok ?? 0)}`;

const araba = (i: Ilan) => (i.tur === "araba" ? i : null);
const ev = (i: Ilan) => (i.tur === "ev" ? i : null);
const tlFiyat = (i: Ilan) => (i.paraBirimi === "TL" ? i.fiyat : null);

const KURALLAR: Kural[] = [
  { anahtarlar: ["fiyatMax"], etiket: (k) => aralikYaz("Fiyat", undefined, k.fiyatMax, paraYaz), bak: (i, k) => aralik(tlFiyat(i), undefined, k.fiyatMax) },
  { anahtarlar: ["fiyatMin"], etiket: (k) => aralikYaz("Fiyat", k.fiyatMin, undefined, paraYaz), bak: (i, k) => aralik(tlFiyat(i), k.fiyatMin) },
  { anahtarlar: ["durum"], etiket: (k) => `Durum: ${k.durum}`, bak: (i, k) => esit(i.durum, k.durum) },
  { anahtarlar: ["il"], etiket: (k) => `İl: ${k.il}`, bak: (i, k) => esit(i.il, k.il) },
  { anahtarlar: ["ilce"], etiket: (k) => `İlçe: ${k.ilce}`, bak: (i, k) => esit(i.ilce, k.ilce) },
  { tur: "araba", anahtarlar: ["marka"], etiket: (k) => `Marka: ${k.marka}`, bak: (i, k) => esit(araba(i)!.marka, k.marka) },
  { tur: "araba", anahtarlar: ["seri"], etiket: (k) => `Seri: ${k.seri}`, bak: (i, k) => esit(araba(i)!.seri, k.seri) },
  { tur: "araba", anahtarlar: ["yilMin", "yilMax"], etiket: (k) => aralikYaz("Yıl", k.yilMin, k.yilMax, String), bak: (i, k) => aralik(araba(i)!.yil, k.yilMin, k.yilMax) },
  { tur: "araba", anahtarlar: ["kmMin", "kmMax"], etiket: (k) => aralikYaz("Km", k.kmMin, k.kmMax), bak: (i, k) => aralik(araba(i)!.km, k.kmMin, k.kmMax) },
  { tur: "araba", anahtarlar: ["yakit"], etiket: (k) => `Yakıt: ${k.yakit}`, bak: (i, k) => esit(araba(i)!.yakit, k.yakit) },
  { tur: "araba", anahtarlar: ["vites"], etiket: (k) => `Vites: ${k.vites}`, bak: (i, k) => esit(araba(i)!.vites, k.vites) },
  { tur: "araba", anahtarlar: ["kasaTipi"], etiket: (k) => `Kasa: ${k.kasaTipi}`, bak: (i, k) => esit(araba(i)!.kasaTipi, k.kasaTipi) },
  { tur: "araba", anahtarlar: ["boyaliMax"], etiket: (k) => `En fazla ${k.boyaliMax} boyalı parça`, bak: (i, k) => aralik(araba(i)!.boyaliParcalar?.length ?? null, undefined, k.boyaliMax) },
  { tur: "araba", anahtarlar: ["degisenMax"], etiket: (k) => `En fazla ${k.degisenMax} değişen parça`, bak: (i, k) => aralik(araba(i)!.degisenParcalar?.length ?? null, undefined, k.degisenMax) },
  { tur: "araba", anahtarlar: ["agirHasarsiz"], etiket: () => "Ağır hasar kaydı olmasın", bak: (i) => { const d = araba(i)!.agirHasarKayitli; return d === null ? null : !d; } },
  { tur: "ev", anahtarlar: ["islem"], etiket: (k) => `İşlem: ${k.islem}`, bak: (i, k) => esit(ev(i)!.islem, k.islem) },
  { tur: "ev", anahtarlar: ["konutTipi"], etiket: (k) => `Konut tipi: ${k.konutTipi}`, bak: (i, k) => esit(ev(i)!.konutTipi, k.konutTipi) },
  { tur: "ev", anahtarlar: ["mahalle"], etiket: (k) => `Mahalle: ${k.mahalle}`, bak: (i, k) => esit(i.mahalle, k.mahalle) },
  { tur: "ev", anahtarlar: ["odaSayisi"], etiket: (k) => `Oda: ${k.odaSayisi}`, bak: (i, k) => esit(ev(i)!.odaSayisi, k.odaSayisi) },
  { tur: "ev", anahtarlar: ["netMin", "netMax"], etiket: (k) => aralikYaz("Net m²", k.netMin, k.netMax), bak: (i, k) => aralik(ev(i)!.netM2, k.netMin, k.netMax) },
  { tur: "ev", anahtarlar: ["yasMin", "yasMax"], etiket: (k) => aralikYaz("Bina yaşı", k.yasMin, k.yasMax), bak: (i, k) => aralik(ev(i)!.binaYasi, k.yasMin, k.yasMax) },
  {
    tur: "ev", anahtarlar: ["kat"], etiket: (k) => `Kat: ${k.kat === "giris" ? "giriş ve altı" : k.kat}`,
    bak: (i, k) => {
      const n = katNo(ev(i)!.bulunduguKat);
      if (n === null) return null;
      return k.kat === "giris" ? n === 0 : k.kat === "1-3" ? n >= 1 && n <= 3 : k.kat === "4-7" ? n >= 4 && n <= 7 : n >= 8;
    },
  },
  { tur: "ev", anahtarlar: ["isitma"], etiket: (k) => `Isıtma: ${k.isitma}`, bak: (i, k) => esit(ev(i)!.isitma, k.isitma) },
  { tur: "ev", anahtarlar: ["esya"], etiket: (k) => (k.esya === "evet" ? "Eşyalı" : "Eşyasız"), bak: (i, k) => { const d = ev(i)!.esyali; return d === null ? null : d === (k.esya === "evet"); } },
  { tur: "ev", anahtarlar: ["krediyeUygun"], etiket: () => "Krediye uygun", bak: (i) => ev(i)!.krediyeUygun },
  { tur: "ev", anahtarlar: ["siteIcinde"], etiket: () => "Site içinde", bak: (i) => ev(i)!.siteIcinde },
  { tur: "ev", anahtarlar: ["asansor"], etiket: () => "Asansör", bak: (i) => ev(i)!.asansor },
  { tur: "ev", anahtarlar: ["otopark"], etiket: () => "Otopark", bak: (i) => ev(i)!.otopark },
];

const etkin = (k: Kriterler, tur = k.tur) =>
  KURALLAR.filter((r) => (!r.tur || r.tur === tur) && r.anahtarlar.some((a) => k[a] !== undefined));

export function uyum(i: Ilan, k: Kriterler): "uyar" | "uymaz" | "bilinmiyor" {
  if (k.tur && i.tur !== k.tur) return "uymaz";
  let eksik = false;
  for (const r of etkin(k, i.tur)) {
    const s = r.bak(i, k);
    if (s === false) return "uymaz";
    if (s === null) eksik = true;
  }
  return eksik ? "bilinmiyor" : "uyar";
}

/** Bilgisi eksik ilan, kullanıcı özellikle istemedikçe kriteri karşılamış sayılmaz. */
export function uyuyorMu(i: Ilan, k: Kriterler): boolean {
  const u = uyum(i, k);
  return u === "uyar" || (u === "bilinmiyor" && k.eksikDahil === true);
}

export type Zorunlu = "tur" | "fiyatMax" | "islem" | "il";
export function eksikKriterler(k: Kriterler): Zorunlu[] {
  const e: Zorunlu[] = [];
  if (!k.tur) e.push("tur");
  if (k.tur === "ev" && !k.islem) e.push("islem");
  if (k.tur === "ev" && !k.il) e.push("il");
  if (!k.fiyatMax) e.push("fiyatMax");
  return e;
}

/** Tür değişince öbür türün kriterlerini atar. */
export function turDegistir(k: Kriterler, tur: "araba" | "ev"): Kriterler {
  if (k.tur === tur) return k;
  return { tur, il: k.il, ilce: k.ilce };
}

const SAYISAL = new Set<string>(["fiyatMin", "fiyatMax", "yilMin", "yilMax", "kmMin", "kmMax", "boyaliMax", "degisenMax", "netMin", "netMax", "yasMin", "yasMax"]);
const ISARET = new Set<string>(["agirHasarsiz", "krediyeUygun", "siteIcinde", "asansor", "otopark", "eksikDahil"]);
const ANAHTARLAR = Object.keys(KriterSema.shape) as (keyof Kriterler)[];

export function urldenOku(sp: URLSearchParams): Kriterler {
  const k: Record<string, unknown> = {};
  for (const a of ANAHTARLAR) {
    const ham = sp.get(a);
    if (ham === null || ham === "") continue;
    const d = SAYISAL.has(a) ? Number(ham) : ISARET.has(a) ? ham === "1" || undefined : ham;
    const s = KriterSema.shape[a].safeParse(d);
    if (s.success && s.data !== undefined) k[a] = s.data;
  }
  return k as Kriterler;
}

export function urlyeYaz(k: Kriterler, ek: Record<string, string | undefined> = {}): string {
  const sp = new URLSearchParams();
  for (const a of ANAHTARLAR) {
    const d = k[a];
    if (d !== undefined) sp.set(a, d === true ? "1" : String(d));
  }
  for (const [a, d] of Object.entries(ek)) if (d) sp.set(a, d);
  return sp.toString();
}

export interface Gevsetme {
  etiket: string;
  adet: number;
  kriterler: Kriterler;
}

/**
 * Sonuç çıkmayınca: hangi kriteri bırakmak kaç ilan getirir?
 * `havuz` aynı türdeki geniş ilan listesidir; sayım burada, kaynağa yeniden gitmeden yapılır.
 */
export function gevsetmeler(havuz: Ilan[], k: Kriterler): Gevsetme[] {
  const say = (y: Kriterler) => havuz.filter((i) => uyuyorMu(i, y)).length;
  const cikar = (rs: Kural[]) => {
    const y: Kriterler = { ...k };
    for (const r of rs) for (const a of r.anahtarlar) delete y[a];
    return y;
  };
  const zorunlu = new Set<string>(["fiyatMax", ...(k.tur === "ev" ? ["islem", "il"] : [])]);
  const birakilabilir = etkin(k).filter((r) => !zorunlu.has(r.anahtarlar[0]));

  const liste: Gevsetme[] = birakilabilir.map((r) => {
    const y = cikar([r]);
    return { etiket: `"${r.etiket(k)}" kriterini kaldır`, adet: say(y), kriterler: y };
  });

  // Üst fiyat zorunlu olduğu için kaldırılmaz, yükseltilir.
  if (k.fiyatMax !== undefined) {
    const fiyatsiz: Kriterler = { ...k };
    delete fiyatsiz.fiyatMax;
    const fiyatlar = havuz
      .filter((i) => uyuyorMu(i, fiyatsiz))
      .map(tlFiyat)
      .filter((f): f is number => f !== null && f > k.fiyatMax!)
      .sort((a, b) => a - b);
    if (fiyatlar.length) {
      const adim = fiyatlar[0] >= 200_000 ? 50_000 : 1_000;
      const yeni = Math.max(Math.ceil(fiyatlar[0] / adim), Math.ceil((k.fiyatMax * 1.1) / adim)) * adim;
      const y = { ...k, fiyatMax: yeni };
      liste.push({ etiket: `En yüksek fiyatı ${paraYaz(yeni)} yap`, adet: say(y), kriterler: y });
    }
  }
  if (!k.eksikDahil) {
    const y: Kriterler = { ...k, eksikDahil: true };
    liste.push({ etiket: "Bilgisi eksik ilanları da göster", adet: say(y), kriterler: y });
  }

  let sonuc = liste.filter((g) => g.adet > 0);
  if (!sonuc.length) {
    for (let i = 0; i < birakilabilir.length; i++)
      for (let j = i + 1; j < birakilabilir.length; j++) {
        const [a, b] = [birakilabilir[i], birakilabilir[j]];
        const y = cikar([a, b]);
        const adet = say(y);
        if (adet) sonuc.push({ etiket: `"${a.etiket(k)}" ve "${b.etiket(k)}" kriterlerini kaldır`, adet, kriterler: y });
      }
  }
  sonuc = sonuc.sort((a, b) => b.adet - a.adet).slice(0, 6);
  return sonuc;
}
