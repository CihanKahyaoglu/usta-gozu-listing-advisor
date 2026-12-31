"use client";
import { useCallback, useSyncExternalStore } from "react";
import { z } from "zod";
import { IlanSema, type Ilan } from "./sema";

const bellek = new Map<string, { ham: string | null; deger: unknown }>();
const OLAY = "usta-yerel";

function oku<T>(anahtar: string, coz: (v: unknown) => T): T {
  let ham: string | null = null;
  try { ham = localStorage.getItem(anahtar); } catch { /* depolama kapalı olabilir */ }
  const eski = bellek.get(anahtar);
  if (eski && eski.ham === ham) return eski.deger as T;
  let veri: unknown = null;
  try { veri = ham === null ? null : JSON.parse(ham); } catch { /* bozuk kayıt boş sayılır */ }
  const deger = coz(veri);
  bellek.set(anahtar, { ham, deger });
  return deger;
}

function useYerel<T>(anahtar: string, coz: (v: unknown) => T, bos: T): [T, (yeni: T) => boolean] {
  const deger = useSyncExternalStore(
    (f) => {
      addEventListener("storage", f); addEventListener(OLAY, f);
      return () => { removeEventListener("storage", f); removeEventListener(OLAY, f); };
    },
    () => oku(anahtar, coz),
    () => bos,
  );
  const yaz = useCallback((yeni: T) => {
    try { localStorage.setItem(anahtar, JSON.stringify(yeni)); } catch { return false; }
    dispatchEvent(new Event(OLAY));
    return true;
  }, [anahtar]);
  return [deger, yaz];
}

const FavoriSema = z.object({
  id: z.string(), yapistir: z.boolean(), tur: z.enum(["araba", "ev"]), baslik: z.string(),
  fiyat: z.number().nullable(), paraBirimi: z.enum(["TL", "USD", "EUR", "GBP"]).nullable(),
  il: z.string().nullable(), ilce: z.string().nullable(), mahalle: z.string().nullable(),
  islem: z.enum(["satılık", "kiralık"]).nullable(), gorsel: z.string().nullable(),
});
export type Favori = z.infer<typeof FavoriSema>;

const liste = <T,>(sema: z.ZodType<T>) => (v: unknown): T[] =>
  Array.isArray(v) ? v.flatMap((x) => { const s = sema.safeParse(x); return s.success ? [s.data] : []; }) : [];
const favoriCoz = liste(FavoriSema);
const ilanCoz = liste(IlanSema as z.ZodType<Ilan>);
const metinCoz = (v: unknown) => (typeof v === "string" ? v : "");
const BOS_F: Favori[] = [], BOS_I: Ilan[] = [];

export const useFavoriler = () => useYerel("usta:favoriler", favoriCoz, BOS_F);
export const useYapistirilan = () => useYerel("usta:yapistirilan", ilanCoz, BOS_I);
export const useSonArama = () => useYerel("usta:sonArama", metinCoz, "");

export const favoriYap = (i: Ilan, yapistir: boolean): Favori => ({
  id: i.id, yapistir, tur: i.tur, baslik: i.baslik, fiyat: i.fiyat, paraBirimi: i.paraBirimi, il: i.il, ilce: i.ilce,
  mahalle: i.mahalle, islem: i.tur === "ev" ? i.islem : null, gorsel: i.gorseller[0] ?? null,
});

const abonelikYok = () => () => {};
/** Sayfa tepkisel hale gelene kadar false; o ana kadar formlar düz HTML gibi gönderilmesin. */
export const useHazir = () => useSyncExternalStore(abonelikYok, () => true, () => false);
