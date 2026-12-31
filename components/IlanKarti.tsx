"use client";
import Link from "next/link";
import type { Ilan, Kriterler } from "@/lib/sema";
import { BELIRTILMEMIS, fiyatYaz, konumYaz, sayiYaz } from "@/lib/bicim";
import { ilanYolu } from "@/lib/istemci";
import { favoriYap, useFavoriler } from "@/lib/yerel";
import { Ikon } from "./Ikon";
import { useMagaza } from "./Magaza";

export function Gorsel({ src, alt, className }: { src: string | null | undefined; alt: string; className: string }) {
  if (!src) return <div className={`grid place-items-center bg-cizgi text-sm text-soluk ${className}`}>Görsel yok</div>;
  // Kaynak adresleri önceden bilinmediği için next/image yerine düz img.
  // biome-ignore lint/performance/noImgElement: üstteki neden
  return <img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" className={`bg-cizgi object-cover ${className}`} />;
}

/** İlanı kullanıcının kendi tıklamasıyla açar; detay isteğine izin böyle doğar. */
export function IlanBaglantisi({ id, kriterler, yapistir, className, children }: {
  id: string; kriterler: Kriterler; yapistir: boolean; className?: string; children: React.ReactNode;
}) {
  const { izinVer } = useMagaza();
  return <Link href={ilanYolu(id, kriterler, yapistir)} prefetch={false} onClick={() => izinVer(id)} className={className}>{children}</Link>;
}

export function FavoriDugmesi({ ilan, yapistir, yazili }: { ilan: Ilan; yapistir: boolean; yazili?: boolean }) {
  const [liste, yaz] = useFavoriler();
  const var_ = liste.some((f) => f.id === ilan.id && f.yapistir === yapistir);
  return (
    <button type="button" aria-pressed={var_} aria-label={yazili ? undefined : `Favori: ${ilan.baslik}`}
      onClick={() => yaz(var_ ? liste.filter((f) => !(f.id === ilan.id && f.yapistir === yapistir)) : [favoriYap(ilan, yapistir), ...liste])}
      className={yazili ? "dugme" : "grid size-11 place-items-center rounded-full bg-yuzey text-soluk shadow-sm hover:text-vurgu aria-pressed:text-vurgu"}>
      <Ikon ad="kalp" dolu={var_} />{yazili && (var_ ? "Favorilerden çıkar" : "Favorilere ekle")}
    </button>
  );
}

const yazi = (d: string | number | null, birim = "") => (d === null ? null : `${typeof d === "number" ? sayiYaz(d) : d}${birim}`);

/** İlanın ilk bakışta sorulan bilgileri. */
export const temelBilgiler = (ilan: Ilan): [string, string | null][] => ilan.tur === "araba"
  ? [["Yıl", ilan.yil === null ? null : String(ilan.yil)], ["Km", yazi(ilan.km)], ["Yakıt", ilan.yakit], ["Vites", ilan.vites]]
  : [["Oda", ilan.odaSayisi], ["Net alan", yazi(ilan.netM2, " m²")], ["Bina yaşı", yazi(ilan.binaYasi)], ["Kat", ilan.bulunduguKat]];

export function IlanKarti({ ilan, kriterler, yapistir }: { ilan: Ilan; kriterler: Kriterler; yapistir: boolean }) {
  const bilgiler = temelBilgiler(ilan);
  return (
    <article className="pano relative flex overflow-hidden focus-within:border-vurgu hover:border-vurgu sm:flex-col">
      <Gorsel src={ilan.gorseller[0]} alt="" className="w-32 shrink-0 self-stretch sm:aspect-[16/10] sm:w-full" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-3 pr-12 sm:pr-3">
        <p className="rakam text-2xl font-extrabold leading-tight [font-stretch:80%]">{fiyatYaz(ilan)}</p>
        <h3 className="font-medium leading-snug">
          <IlanBaglantisi id={ilan.id} kriterler={kriterler} yapistir={yapistir} className="line-clamp-2 outline-none after:absolute after:inset-0 after:rounded-[10px] focus-visible:after:outline-3 focus-visible:after:outline-vurgu">
            {ilan.baslik}
          </IlanBaglantisi>
        </h3>
        <p className="text-sm text-soluk">{konumYaz(ilan)}</p>
        <dl className="rakam mt-auto grid grid-cols-2 gap-x-3 gap-y-0.5 border-t border-cizgi pt-2 text-sm">
          {bilgiler.map(([ad, d]) => (
            <div key={ad} className="flex min-w-0 flex-wrap gap-x-1.5">
              <dt className="text-soluk">{ad}</dt>
              <dd className={d === null ? "text-soluk" : "font-medium"}>{d ?? BELIRTILMEMIS.toLocaleLowerCase("tr")}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="absolute right-1.5 top-1.5 z-10"><FavoriDugmesi ilan={ilan} yapistir={yapistir} /></div>
    </article>
  );
}
