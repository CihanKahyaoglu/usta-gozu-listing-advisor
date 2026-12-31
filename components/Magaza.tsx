"use client";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { AramaYaniti } from "@/lib/istemci";

export type Kaynak = "demo" | "yapistir" | "api";
export interface Sonuc extends AramaYaniti { anahtar: string }

interface Magaza {
  kaynak: Kaynak;
  /** Son arama sonucu; detaydan geri dönünce yeniden sorgu gitmesin diye bellekte tutulur. */
  sonuc: Sonuc | null;
  setSonuc: (s: Sonuc | null) => void;
  /** Kullanıcının tıklayarak açtığı ilanlar. Yalnız bunlar için kendiliğinden detay isteği gider. */
  izinVer: (id: string) => void;
  izinliMi: (id: string) => boolean;
}
const Baglam = createContext<Magaza | null>(null);

export function MagazaSaglayici({ kaynak, children }: { kaynak: Kaynak; children: React.ReactNode }) {
  const [sonuc, setSonuc] = useState<Sonuc | null>(null);
  const izinli = useRef(new Set<string>());
  const izinVer = useCallback((id: string) => void izinli.current.add(id), []);
  const izinliMi = useCallback((id: string) => izinli.current.has(id), []);
  const deger = useMemo(() => ({ kaynak, sonuc, setSonuc, izinVer, izinliMi }), [kaynak, sonuc, izinVer, izinliMi]);
  return <Baglam value={deger}>{children}</Baglam>;
}
export function useMagaza() {
  const m = useContext(Baglam);
  if (!m) throw new Error("MagazaSaglayici eksik");
  return m;
}
