import { ArabaSema, EvSema, type Tur } from "../sema";
import { alanlar, type Alan } from "../alanlar";
import { sade } from "../bicim";
import { ILLER, PARCALAR } from "../secenekler";

/** Forma giden taslak: alan adı -> değer. Bulunamayan alan null. */
export type Taslak = Record<string, unknown> & { tur: Tur | null };
export interface Ayiklama { taslak: Taslak; notlar: string[] }

const TELEFON = /(?<!\d)(?:(?:\+|00)?90[\s.-]?|0[\s.-]?)?\(?5\d{2}\)?[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}(?!\d)|(?<!\d)(?:\+90[\s.-]?|0)\(?[2348]\d{2}\)?[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}(?!\d)/g;
const KISI = /^\s*(ilan sahibi|sat[ıi]c[ıi]( ad[ıi])?|ad soyad|yetkili|ileti[şs]im|telefon|cep( tel(efonu)?)?|gsm|tel|i[şs])\s*[:\t].*$/gim;

/** Satıcı adı ve telefonu uygulamaya hiç girmesin. */
export const kisiselTemizle = (m: string) => m.replace(KISI, "").replace(TELEFON, "[telefon çıkarıldı]");

const duz = (s: string) => sade(s.replace(/²/g, "2"));
const AYLAR = ["ocak", "subat", "mart", "nisan", "mayis", "haziran", "temmuz", "agustos", "eylul", "ekim", "kasim", "aralik"];

function sayiCoz(ham: string): number | "aralik" | null {
  const t = duz(ham);
  if (/\d\s*(-|–|ile)\s*\d|arasi|uzeri|alti\b/.test(t)) return "aralik";
  const m = t.match(/\d{1,3}(?:\.\d{3})+|\d+/);
  if (!m) return null;
  const n = Number(m[0].replace(/\./g, ""));
  return /^\s*bin\b/.test(t.slice(m.index! + m[0].length)) ? n * 1000 : n;
}

function tarihCoz(ham: string): string | null {
  const m = duz(ham).match(/(\d{1,2})[\s./-]+([a-z]+|\d{1,2})[\s./-]+(\d{4})/);
  if (!m) return null;
  const ay = /^\d/.test(m[2]) ? Number(m[2]) : AYLAR.indexOf(m[2]) + 1;
  return ay >= 1 && ay <= 12 ? `${m[3]}-${String(ay).padStart(2, "0")}-${m[1].padStart(2, "0")}` : null;
}

/** Metinde aynı anlama gelen yazılışları form seçeneklerine çevirir. */
function metinCoz(a: Alan, ham: string): string | null {
  const t = duz(ham);
  if (!t || /^(belirtilmemis|bilinmiyor|-)$/.test(t)) return null;
  if (a.ad === "durum") return /sifir/.test(t) ? "sıfır" : /ikinci|2\. ?el/.test(t) ? "ikinci el" : null;
  if (a.ad === "vites" && t === "duz") return "Manuel";
  if (a.ad === "yakit" && /lpg/.test(t)) return "LPG & Benzin";
  if (a.ad === "kasaTipi") ham = ham.split("/")[0];
  if (a.ad === "islem") return /satilik/.test(t) ? "satılık" : /kiralik/.test(t) ? "kiralık" : null;
  const es = a.secenekler?.find((s) => duz(s) === duz(ham));
  return es ?? (a.kapali ? null : ham.trim());
}

function coz(a: Alan, ham: string, notlar: string[]): unknown {
  const t = duz(ham);
  switch (a.tip) {
    case "evet":
      if (/^(yok|hayir|degil|uygun degil)/.test(t)) return false;
      if (/^(evet|var|uygun)/.test(t) || (a.ad === "otopark" && /otopark/.test(t))) return true;
      return null;
    case "parca": {
      if (/^(yok|hayir|-)/.test(t)) return [];
      const p = ham.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);
      return p.length ? p.map((x) => PARCALAR.find((y) => duz(y) === duz(x)) ?? x) : null;
    }
    case "tarih": return tarihCoz(ham);
    case "para": case "sayi": case "yil": {
      if (a.ad === "tramerTutari" && /^yok/.test(t)) return 0;
      const n = sayiCoz(ham);
      if (n === "aralik") {
        notlar.push(`${a.etiket} ilanda "${ham.trim()}" diye yazıyor. Kesin sayı olmadığı için boş bıraktım.`);
        return null;
      }
      return n;
    }
    default: return metinCoz(a, ham);
  }
}

const FIYAT_SATIRI = /^(\d{1,3}(?:\.\d{3})+|\d{4,})\s*(TL|₺|USD|\$|EUR|€|GBP|£)$/i;
const BIRIM: Record<string, string> = { tl: "TL", "₺": "TL", usd: "USD", $: "USD", eur: "EUR", "€": "EUR", gbp: "GBP", "£": "GBP" };
const birimBul = (s: string) => { const m = s.match(/TL|₺|USD|\$|EUR|€|GBP|£/i); return m ? BIRIM[m[0].toLowerCase()] : null; };

const DISARIDA = /^(ilan no|aciklama|ilan sahibi|satici|iletisim|telefon|konum|adres)$/;

export function bosTaslak(tur: Tur | null): Taslak {
  const t: Taslak = { tur, baslik: null, aciklama: null, kaynakUrl: null };
  if (tur) for (const a of alanlar(tur)) t[a.ad] = null;
  return t;
}

/** Yapay zekâ yokken: "Etiket: değer" düzenindeki satırları okur. */
export function kodlaAyikla(hamMetin: string): Ayiklama {
  const kaynakUrl = hamMetin.match(/https?:\/\/[^\s<>"]+/)?.[0] ?? null;
  const satirlar = kisiselTemizle(hamMetin).split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const tumu = duz(satirlar.join("\n"));
  const say = (l: RegExp[]) => l.filter((x) => x.test(tumu)).length;
  const a = say([/\bvites\b/, /\bmarka\b/, /\bkm\b|kilometre/, /\byakit\b/, /motor (gucu|hacmi)/, /\bkasa tipi\b/]);
  const e = say([/oda sayisi/, /\bm2\b/, /\bisitma\b/, /bina yasi/, /\baidat\b/, /emlak tipi|\bdaire\b/, /\btapu\b/]);
  const tur: Tur | null = a === e ? null : a > e ? "araba" : "ev";
  const taslak = bosTaslak(tur);
  const notlar: string[] = [];
  taslak.kaynakUrl = kaynakUrl;

  const alanListesi = tur ? alanlar(tur) : [];
  const etiketler = new Map<string, Alan>();
  for (const al of alanListesi) for (const ad of [al.etiket, ...(al.adlar ?? [])]) etiketler.set(duz(ad), al);
  const etiketMi = (s: string) => { const d = duz(s.replace(/:$/, "")); return etiketler.has(d) || DISARIDA.test(d) || d === "emlak tipi" || d === "baslik"; };

  const kullanilan = new Set<number>();
  const isle = (etiket: string, deger: string) => {
    const d = duz(etiket);
    if (d === "baslik") { taslak.baslik = deger; return; }
    if (d === "emlak tipi" && tur === "ev") {
      taslak.islem = metinCoz({ ad: "islem" } as Alan, deger);
      deger = deger.replace(/sat[ıi]l[ıi]k|kiral[ıi]k/i, "").trim();
      if (!deger) return;
    }
    const al = etiketler.get(d);
    if (!al || taslak[al.ad] !== null) return;
    taslak[al.ad] = coz(al, deger, notlar);
    if (al.ad === "fiyat") taslak.paraBirimi = birimBul(deger) ?? taslak.paraBirimi;
  };

  for (let i = 0; i < satirlar.length; i++) {
    const s = satirlar[i];
    const m = s.match(/^([^:\t]{2,40}?)\s*(?::|\t+| {2,})\s*(.+)$/);
    if (m && etiketMi(m[1])) { isle(m[1], m[2]); kullanilan.add(i); continue; }
    if (!etiketMi(s) || i + 1 >= satirlar.length || etiketMi(satirlar[i + 1])) { if (etiketMi(s)) kullanilan.add(i); continue; }
    const d = duz(s.replace(/:$/, ""));
    kullanilan.add(i);
    if (d === "aciklama") continue;
    if (etiketler.get(d)?.tip === "parca") {
      const p: string[] = [];
      while (i + 1 < satirlar.length && PARCALAR.some((x) => duz(x) === duz(satirlar[i + 1]))) { p.push(satirlar[++i]); kullanilan.add(i); }
      if (p.length) { isle(s, p.join(",")); continue; }
    }
    kullanilan.add(++i);
    isle(s.replace(/:$/, ""), satirlar[i]);
  }

  satirlar.forEach((s, i) => {
    if (kullanilan.has(i)) return;
    const f = s.match(FIYAT_SATIRI);
    if (f && tur && taslak.fiyat === null) {
      taslak.fiyat = Number(f[1].replace(/\./g, "")); taslak.paraBirimi = birimBul(f[2]); kullanilan.add(i); return;
    }
    const p = s.split(/\s*[/>]\s*/);
    const il = p.length > 1 && p.length <= 4 ? ILLER.find((x) => duz(x) === duz(p[0])) : undefined;
    if (il && tur && taslak.il === null) {
      taslak.il = il; taslak.ilce ??= p[1] || null; taslak.mahalle ??= p[2]?.replace(/\s*(mah(allesi)?|mh)\.?$/i, "") || null; kullanilan.add(i);
    }
  });

  const kalan = satirlar.filter((s, i) => !kullanilan.has(i) && !/^https?:\/\/\S+$/.test(s) && s !== "[telefon çıkarıldı]");
  if (taslak.baslik === null && kalan.length && kalan[0].length <= 300) taslak.baslik = kalan.shift()!;
  taslak.aciklama = kalan.join("\n").slice(0, 20000) || null;
  return { taslak, notlar };
}

/** Metinde geçen sayılar; "85 bin" gibi yazımlar da açılır. */
function metindekiSayilar(metin: string): Set<number> {
  const s = new Set<number>();
  for (const m of metin.matchAll(/(\d{1,3}(?:[.,]\d{3})+|\d+)(?:[.,](\d+))?(\s*(?:bin|milyon))?/gi)) {
    const tam = Number(m[1].replace(/\D/g, ""));
    const n = m[2] ? Number(`${tam}.${m[2]}`) : tam;
    s.add(tam); s.add(n);
    const k = m[3]?.trim().toLowerCase();
    if (k) s.add(Math.round(n * (k === "bin" ? 1e3 : 1e6)));
  }
  return s;
}

/** Yapay zekâ yanıtını alan alan doğrular. Şemaya uymayan ya da metinde geçmeyen sayı null olur. */
export function aiYanitiniTemizle(yanit: unknown, hamMetin: string): Ayiklama {
  const v = (yanit && typeof yanit === "object" ? yanit : {}) as Record<string, unknown>;
  const tur: Tur | null = v.tur === "araba" || v.tur === "ev" ? v.tur : null;
  const taslak = bosTaslak(tur);
  const notlar: string[] = [];
  const temizMetin = (x: unknown, n: number) => (typeof x === "string" && x.trim() ? kisiselTemizle(x).trim().slice(0, n) || null : null);
  taslak.baslik = temizMetin(v.baslik, 300);
  taslak.aciklama = temizMetin(v.aciklama, 20000);
  // Adresi modelden değil doğrudan metinden al.
  taslak.kaynakUrl = hamMetin.match(/https?:\/\/[^\s<>"]+/)?.[0] ?? null;
  if (!tur) return { taslak, notlar };

  const sekil = (tur === "araba" ? ArabaSema : EvSema).shape as unknown as Record<string, { safeParse(x: unknown): { success: boolean; data?: unknown } }>;
  const sayilar = metindekiSayilar(hamMetin);
  for (const a of alanlar(tur)) {
    const s = sekil[a.ad].safeParse(v[a.ad] ?? null);
    let d = s.success ? (s.data ?? null) : null;
    if (d === "") d = null;
    if (typeof d === "number" && d !== 0 && !sayilar.has(d)) {
      notlar.push(`${a.etiket} metinde bu haliyle geçmediği için boş bıraktım. İlana bakıp kendin yaz.`);
      d = null;
    }
    taslak[a.ad] = d;
  }
  return { taslak, notlar };
}
