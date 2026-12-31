import { z } from "zod";

const metin = (enFazla = 200) => z.string().trim().max(enFazla).nullable().default(null);
const sayi = z.number().finite().nonnegative().nullable().default(null);
const evetHayir = z.boolean().nullable().default(null);
const parcalar = z.array(z.string().trim().min(1).max(60)).max(40).nullable().default(null);
const webAdresi = z.string().max(2000).regex(/^https?:\/\//i);
const gorsel = z.string().max(2000).regex(/^(https?:\/\/|\/(?!\/))/i);

const ortak = {
  id: z.string().min(1).max(100),
  baslik: z.string().trim().min(1).max(300),
  /** Yapıştırılan metinde fiyat yoksa null kalabilir. */
  fiyat: sayi,
  paraBirimi: z.enum(["TL", "USD", "EUR", "GBP"]).nullable().default(null),
  il: metin(60),
  ilce: metin(60),
  mahalle: metin(100),
  /** YYYY-AA-GG */
  ilanTarihi: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().default(null),
  aciklama: metin(20000),
  gorseller: z.array(gorsel).max(40).default([]),
  kaynakUrl: webAdresi.nullable().default(null),
  saticiTipi: metin(60),
};

const durum = z.enum(["sıfır", "ikinci el"]).nullable().default(null);

export const ArabaSema = z.object({
  ...ortak,
  tur: z.literal("araba"),
  marka: metin(60),
  seri: metin(60),
  model: metin(120),
  yil: sayi,
  km: sayi,
  durum,
  yakit: metin(40),
  vites: metin(40),
  kasaTipi: metin(40),
  /** İlanlarda "1301 - 1600 cm3" gibi aralık da geçtiği için metin. */
  motorHacmi: metin(40),
  motorGucu: metin(40),
  cekis: metin(40),
  renk: metin(40),
  /** null: bilinmiyor, []: yok */
  boyaliParcalar: parcalar,
  degisenParcalar: parcalar,
  tramerTutari: sayi,
  agirHasarKayitli: evetHayir,
  garanti: evetHayir,
  takas: evetHayir,
});

export const EvSema = z.object({
  ...ortak,
  tur: z.literal("ev"),
  islem: z.enum(["satılık", "kiralık"]).nullable().default(null),
  konutTipi: metin(40),
  brutM2: sayi,
  netM2: sayi,
  odaSayisi: metin(20),
  binaYasi: sayi,
  durum,
  /** "3", "Giriş Katı", "Çatı Katı" gibi değerler alır. */
  bulunduguKat: metin(40),
  katSayisi: sayi,
  isitma: metin(60),
  banyoSayisi: sayi,
  balkon: evetHayir,
  asansor: evetHayir,
  otopark: evetHayir,
  esyali: evetHayir,
  siteIcinde: evetHayir,
  aidat: sayi,
  depozito: sayi,
  tapuDurumu: metin(60),
  krediyeUygun: evetHayir,
  cephe: metin(80),
});

export const IlanSema = z.discriminatedUnion("tur", [ArabaSema, EvSema]);

export type Araba = z.infer<typeof ArabaSema>;
export type Ev = z.infer<typeof EvSema>;
export type Ilan = z.infer<typeof IlanSema>;
export type Tur = Ilan["tur"];

const kSayi = z.number().finite().nonnegative().optional();
const kMetin = z.string().trim().min(1).max(100).optional();
const kEvet = z.literal(true).optional();

export const KriterSema = z.object({
  tur: z.enum(["araba", "ev"]).optional(),
  fiyatMin: kSayi,
  fiyatMax: kSayi,
  durum: z.enum(["sıfır", "ikinci el"]).optional(),
  il: kMetin,
  ilce: kMetin,
  // araba
  marka: kMetin,
  seri: kMetin,
  yilMin: kSayi,
  yilMax: kSayi,
  kmMin: kSayi,
  kmMax: kSayi,
  yakit: kMetin,
  vites: kMetin,
  kasaTipi: kMetin,
  boyaliMax: kSayi,
  degisenMax: kSayi,
  agirHasarsiz: kEvet,
  // ev
  islem: z.enum(["satılık", "kiralık"]).optional(),
  konutTipi: kMetin,
  mahalle: kMetin,
  odaSayisi: kMetin,
  netMin: kSayi,
  netMax: kSayi,
  yasMin: kSayi,
  yasMax: kSayi,
  kat: z.enum(["giris", "1-3", "4-7", "8+"]).optional(),
  isitma: kMetin,
  esya: z.enum(["evet", "hayir"]).optional(),
  krediyeUygun: kEvet,
  siteIcinde: kEvet,
  asansor: kEvet,
  otopark: kEvet,
  /** Süzülen alanı belirtilmemiş ilanlar da gelsin. */
  eksikDahil: kEvet,
});
export type Kriterler = z.infer<typeof KriterSema>;

const kisa = z.string().trim().min(1).max(700);

export const UstaYanitSema = z.object({
  secilenYorum: z.object({
    ilanId: z.string(),
    ozet: z.string().trim().min(1).max(1200),
    artilar: z.array(kisa).max(4),
    eksiler: z.array(kisa).max(4),
    uyarilar: z.array(kisa).max(8),
  }),
  benzerYorum: z
    .object({
      ilanId: z.string(),
      nedenBenzer: kisa,
      hangisi: z.enum(["secilen", "benzer", "farketmez"]),
      gerekce: kisa,
    })
    .nullable(),
  ustSecenekYorum: z
    .object({
      ilanId: z.string(),
      baslik: kisa,
      kazanc: z.array(kisa).max(3),
      kayip: z.array(kisa).min(1).max(3),
      degerMi: z.enum(["evet", "hayır", "duruma göre"]),
      gerekce: z.string().trim().min(1).max(1200),
    })
    .nullable(),
  saticiyaSor: z.array(kisa).min(3).max(5),
  gitmedenKontrol: z.array(kisa).min(3).max(5),
  sonSoz: kisa,
});
export type UstaYanit = z.infer<typeof UstaYanitSema>;
