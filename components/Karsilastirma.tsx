"use client";
import { useMemo, useState } from "react";
import type { Ilan, Kriterler } from "@/lib/sema";
import { karsilastir } from "@/lib/alanlar";
import { fiyatYaz, konumYaz } from "@/lib/bicim";
import { Gorsel, IlanBaglantisi } from "./IlanKarti";
import { Isaret } from "./girdiler";

export function Karsilastirma({ secilen, aday, adayAdi, kriterler, yapistir, not }: {
  secilen: Ilan; aday: Ilan; adayAdi: string; kriterler: Kriterler; yapistir: boolean; not?: React.ReactNode;
}) {
  const [yalnizFark, setYalnizFark] = useState(false);
  const satirlar = useMemo(() => karsilastir(secilen, aday), [secilen, aday]);
  const hucre = (metin: string, iyi: boolean) => (
    <td className={`break-words px-2 py-2 align-top sm:px-3 ${iyi ? "font-semibold text-iyi" : ""} ${metin === "Belirtilmemiş" ? "text-soluk" : ""}`}>
      {iyi && <span aria-hidden="true">✓ </span>}{metin}{iyi && <span className="sr-only"> (daha iyi)</span>}
    </td>
  );
  return (
    <div className="pano overflow-hidden">
      <IlanBaglantisi id={aday.id} kriterler={kriterler} yapistir={yapistir} className="group flex items-center gap-4 border-b border-cizgi p-3 outline-offset-[-3px] sm:p-4">
        <Gorsel src={aday.gorseller[0]} alt="" className="h-20 w-28 shrink-0 rounded-md sm:h-24 sm:w-36" />
        <span className="min-w-0">
          <span className="rakam block text-xl font-bold">{fiyatYaz(aday)}</span>
          <span className="block bag group-hover:decoration-2">{aday.baslik}</span>
          <span className="block text-sm text-soluk">{konumYaz(aday)}</span>
        </span>
      </IlanBaglantisi>
      {not && <div className="border-b border-cizgi p-3 sm:p-4">{not}</div>}
      <div className="flex flex-wrap items-center justify-between gap-x-4 px-3 py-1.5 text-sm sm:px-4">
        <span><span className="font-semibold text-iyi">✓</span> o satırda alıcı için daha iyi olan</span>
        <Isaret etiket="Yalnızca farklar" deger={yalnizFark} degistir={(d) => setYalnizFark(d ?? false)} />
      </div>
      <table className="rakam w-full table-fixed border-collapse text-sm sm:text-base">
        <caption className="sr-only">Baktığın ilan ile {adayAdi} karşılaştırması</caption>
        <thead>
          <tr className="border-y border-cizgi text-left">
            <th scope="col" className="w-[30%] px-2 py-2 font-medium text-soluk sm:px-3">Özellik</th>
            <th scope="col" className="px-2 py-2 sm:px-3">Baktığın ilan</th>
            <th scope="col" className="px-2 py-2 sm:px-3">{adayAdi}</th>
          </tr>
        </thead>
        <tbody>
          {satirlar.filter((s) => !yalnizFark || s.farkli).map((s) => (
            <tr key={s.ad} className={`border-b border-cizgi last:border-0 ${s.farkli ? "bg-fark" : ""}`}>
              <th scope="row" className="px-2 py-2 text-left align-top font-medium [overflow-wrap:anywhere] sm:px-3">{s.etiket}</th>
              {hucre(s.secilen, s.iyi === "secilen")}
              {hucre(s.aday, s.iyi === "aday")}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
