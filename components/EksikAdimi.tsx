"use client";
import { useEffect, useRef, useState } from "react";
import type { Kriterler } from "@/lib/sema";
import { eksikKriterler, type Zorunlu } from "@/lib/kriter";
import { ZorunluAlan } from "./KriterAlanlari";

/** Arama için eksik kalan zorunlu kriterleri soran küçük pencere. */
export function EksikAdimi({ kriterler, kapat, tamam }: { kriterler: Kriterler; kapat: () => void; tamam: (k: Kriterler) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [k, setK] = useState(kriterler);
  const [sorulan, setSorulan] = useState<Zorunlu[]>(() => eksikKriterler(kriterler));
  useEffect(() => { ref.current?.showModal(); }, []);

  const degistir = (y: Kriterler) => {
    setK(y);
    // Tür yeni seçildiyse o türün zorunluları da listeye girer; doldurulan alan kaybolmaz.
    setSorulan((s) => [...s, ...eksikKriterler(y).filter((e) => !s.includes(e))].filter((e) => y.tur === "ev" || (e !== "islem" && e !== "il")));
  };
  const kalan = eksikKriterler(k);
  return (
    <dialog ref={ref} onClose={kapat} aria-labelledby="eksik-baslik" className="w-[min(26rem,calc(100vw-2rem))] rounded-xl bg-yuzey p-5 text-metin">
      <form onSubmit={(e) => { e.preventDefault(); if (!kalan.length) tamam(k); }} className="space-y-4">
        <h2 id="eksik-baslik" className="text-xl">Aramadan önce {sorulan.length > 1 ? "birkaç bilgi" : "bir bilgi"} eksik</h2>
        {sorulan.map((ad) => <ZorunluAlan key={ad} ad={ad} k={k} degistir={degistir} />)}
        <div className="flex flex-wrap gap-2 pt-1">
          <button type="submit" className="dugme-ana flex-1" disabled={kalan.length > 0}>İlanları Getir</button>
          <button type="button" className="dugme" onClick={() => ref.current?.close()}>Vazgeç</button>
        </div>
      </form>
    </dialog>
  );
}
