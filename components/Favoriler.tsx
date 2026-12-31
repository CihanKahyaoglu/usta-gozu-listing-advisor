"use client";
import Link from "next/link";
import { fiyatYaz, konumYaz } from "@/lib/bicim";
import { useFavoriler } from "@/lib/yerel";
import { Gorsel, IlanBaglantisi } from "./IlanKarti";

export function Favoriler() {
  const [liste, yaz] = useFavoriler();
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl">Favoriler</h1>
      {liste.length === 0 ? (
        <div className="mt-5 rounded-lg border border-dashed border-cizgi-koyu p-8 text-center">
          <p>Favorin yok. Bir ilanın üstündeki kalbe basınca burada görünür.</p>
          <Link href="/" className="dugme mt-4">İlan ara</Link>
        </div>
      ) : (
        <>
          <p className="mt-2 text-soluk">Fiyatlar ilanı eklediğin andaki halidir. Güncelini görmek için ilanı aç.</p>
          <ul className="pano mt-4 divide-y divide-cizgi">
            {liste.map((f) => (
              <li key={`${f.yapistir}-${f.id}`} className="flex flex-wrap items-center gap-3 p-3">
                <Gorsel src={f.gorsel} alt="" className="h-16 w-24 rounded" />
                <div className="min-w-0 flex-1 basis-48">
                  <IlanBaglantisi id={f.id} yapistir={f.yapistir} kriterler={{ tur: f.tur, islem: f.islem ?? undefined, il: f.tur === "ev" ? f.il ?? undefined : undefined }} className="bag">{f.baslik}</IlanBaglantisi>
                  <p className="rakam text-sm text-soluk">{fiyatYaz(f)} · {konumYaz(f)}{f.yapistir && " · Yapıştırdığın ilan"}</p>
                </div>
                <button type="button" className="dugme" aria-label={`Favorilerden çıkar: ${f.baslik}`} onClick={() => yaz(liste.filter((x) => x !== f))}>Çıkar</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
