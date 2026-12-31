import { ORNEK } from "@/lib/ornek";
import { paraYaz } from "@/lib/bicim";
import { FiyatCetveli } from "./FiyatCetveli";
import { Maddeler } from "./UstaNotu";

const tl = (fiyat: number) => ({ fiyat, paraBirimi: "TL" as const });

/** Sitenin ne ürettiğini demo ilanlarla gösterir; istek göndermez. */
export function OrnekKarsilastirma() {
  const { secilen, benzer, ust } = ORNEK;
  return (
    <section aria-labelledby="ornek-b" className="pano p-4 sm:p-6">
      <h2 id="ornek-b" className="text-xl">Örnek: {secilen.baslik}</h2>
      <p className="mb-3 mt-1 text-sm text-soluk">Demo ilanlarla hazırlandı. İlanlar uydurmadır.</p>
      <FiyatCetveli secilen={tl(secilen.fiyat)} adaylar={[{ ad: "Benzer ilan", ilan: tl(benzer.fiyat) }, { ad: "Üst seçenek", ilan: tl(ust.fiyat) }]} />
      <div className="mt-5 border-t border-cizgi pt-4">
        <p className="mb-2 font-semibold">{paraYaz(ust.fiyat - secilen.fiyat)} eklersen {ust.baslik}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Maddeler baslik="Kazancın" liste={[...ust.kazanc]} />
          <Maddeler baslik="Kaybın" liste={[...ust.kayip]} />
        </div>
      </div>
    </section>
  );
}

const ADIMLAR = [
  ["Kriterlerini yaz", "Fiyat, konum, yıl, oda sayısı gibi aradıklarını seç. Sen basmadan ilan çekilmez."],
  ["Bir ilanı aç", "Bütün bilgileri, varsa boya ve değişen çizimiyle gör. İlanda yazmayan şey tahmin edilmez."],
  ["Yan yana tart", "En benzer ilanı ve biraz fazla ödeyince ne kazanıp ne kaybedeceğini karşılaştır."],
] as const;

export function NasilCalisir() {
  return (
    <section aria-labelledby="nasil-b">
      <h2 id="nasil-b" className="text-2xl">Nasıl çalışır?</h2>
      <ol className="mt-4 grid gap-6 sm:grid-cols-3">
        {ADIMLAR.map(([ad, metin], i) => (
          <li key={ad} className="border-t-3 border-vurgu pt-3">
            <h3 className="text-lg font-bold">{i + 1}. {ad}</h3>
            <p className="mt-1 text-soluk">{metin}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
