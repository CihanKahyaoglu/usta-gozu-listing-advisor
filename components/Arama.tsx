"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Ilan, Kriterler } from "@/lib/sema";
import { eksikKriterler, urldenOku, urlyeYaz, type Gevsetme } from "@/lib/kriter";
import { saatYaz, sayiYaz } from "@/lib/bicim";
import { gonder, type AramaYaniti } from "@/lib/istemci";
import { useHazir, useSonArama, useYapistirilan } from "@/lib/yerel";
import { EksikAdimi } from "./EksikAdimi";
import { Hata } from "./girdiler";
import { Ikon } from "./Ikon";
import { NasilCalisir, OrnekKarsilastirma } from "./Karsilama";
import { IlanKarti } from "./IlanKarti";
import { KriterAlanlari, TurSecimi } from "./KriterAlanlari";
import { useMagaza } from "./Magaza";

const SAYFA = 20;
type Siralama = "tarih" | "fiyat-artan" | "fiyat-azalan" | "km" | "m2";
const SIRALAR: Record<Siralama, { ad: string; al: (i: Ilan) => number | null; azalan?: boolean; tur?: Ilan["tur"] }> = {
  tarih: { ad: "En yeni ilan", al: (i) => (i.ilanTarihi ? Date.parse(i.ilanTarihi) : null), azalan: true },
  "fiyat-artan": { ad: "Fiyat: düşükten yükseğe", al: (i) => i.fiyat },
  "fiyat-azalan": { ad: "Fiyat: yüksekten düşüğe", al: (i) => i.fiyat, azalan: true },
  km: { ad: "Km: azdan çoğa", al: (i) => (i.tur === "araba" ? i.km : null), tur: "araba" },
  m2: { ad: "Net m²: büyükten küçüğe", al: (i) => (i.tur === "ev" ? i.netM2 : null), azalan: true, tur: "ev" },
};
const sirala = (l: Ilan[], s: Siralama) => {
  const { al, azalan } = SIRALAR[s];
  return [...l].sort((a, b) => {
    const x = al(a), y = al(b);
    if (x === null || y === null) return Number(x === null) - Number(y === null);
    return azalan ? y - x : x - y;
  });
};
const tersAralik = (k: Kriterler) =>
  ([["fiyatMin", "fiyatMax"], ["yilMin", "yilMax"], ["kmMin", "kmMax"], ["netMin", "netMax"], ["yasMin", "yasMax"]] as const)
    .some(([a, b]) => k[a] !== undefined && k[b] !== undefined && k[a] > k[b]);

export function Arama() {
  const sp = useSearchParams();
  const hazir = useHazir();
  const { kaynak, sonuc, setSonuc } = useMagaza();
  const yapistir = kaynak === "yapistir" || sp.get("kaynak") === "yapistir";
  const [yapistirilan] = useYapistirilan();
  const [sonArama, setSonArama] = useSonArama();

  const [k, setK] = useState<Kriterler>(() => urldenOku(new URLSearchParams(sp)));
  const [siralama, setSiralama] = useState<Siralama>("tarih");
  const [sayfa, setSayfa] = useState(1);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [eksikAcik, setEksikAcik] = useState(false);
  const baslik = useRef<HTMLHeadingElement>(null);
  const surum = useRef(0);

  const ek = { kaynak: yapistir && kaynak !== "yapistir" ? "yapistir" : undefined };
  const anahtar = urlyeYaz(k, ek);

  // URL dışarıdan değişirse (geri tuşu, menü bağlantısı) form ona uyar.
  const urlAnahtari = urlyeYaz(urldenOku(new URLSearchParams(sp)), ek);
  const sonYazilan = useRef(urlAnahtari);
  useEffect(() => {
    if (urlAnahtari === sonYazilan.current) return;
    sonYazilan.current = urlAnahtari;
    setK(urldenOku(new URLSearchParams(urlAnahtari)));
    setHata(null);
  }, [urlAnahtari]);

  const degistir = (y: Kriterler) => {
    setK(y);
    const s = urlyeYaz(y, ek);
    sonYazilan.current = s;
    history.replaceState(null, "", s ? `/?${s}` : "/");
  };

  async function getir(istenen: Kriterler, yenile = false) {
    if (yukleniyor || tersAralik(istenen)) return;
    if (eksikKriterler(istenen).length) { setEksikAcik(true); return; }
    const no = ++surum.current;
    setYukleniyor(true); setHata(null);
    try {
      const y = await gonder<AramaYaniti>("/api/ilanlar", { kriterler: istenen, yenile, yapistirModu: yapistir, yapistirilan: yapistir ? yapistirilan : [] });
      if (no !== surum.current) return;
      const a = urlyeYaz(istenen, ek);
      setSonuc({ ...y, anahtar: a });
      setSonArama(a);
      setSayfa(1);
      requestAnimationFrame(() => baslik.current?.focus());
    } catch (e) {
      if (no === surum.current) setHata((e as Error).message);
    } finally {
      if (no === surum.current) setYukleniyor(false);
    }
  }
  const uygula = (g: Gevsetme) => { degistir(g.kriterler); void getir(g.kriterler); };

  const gorunen = sonuc?.anahtar.includes(`tur=${k.tur}`) && sonuc.anahtar.includes("kaynak=yapistir") === Boolean(ek.kaynak) ? sonuc : null;
  const aktifSira: Siralama = SIRALAR[siralama].tur && SIRALAR[siralama].tur !== k.tur ? "tarih" : siralama;
  const sirali = useMemo(() => (gorunen ? sirala(gorunen.ilanlar, aktifSira) : []), [gorunen, aktifSira]);
  const sayfaSayisi = Math.max(1, Math.ceil(sirali.length / SAYFA));
  const s = Math.min(sayfa, sayfaSayisi);

  const eksikPencere = eksikAcik && (
    <EksikAdimi kriterler={k} kapat={() => setEksikAcik(false)} tamam={(y) => { setEksikAcik(false); degistir(y); void getir(y); }} />
  );

  if (!k.tur)
    return (
      <div className="space-y-12 py-4 sm:py-10">
        <div className="grid items-center gap-10 lg:grid-cols-[5fr_6fr] lg:gap-14">
        <div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl">Araba mı, ev&nbsp;mi bakıyorsun?</h1>
        <p className="mt-4 max-w-prose text-lg text-soluk">İlanını seç; Usta artısını eksisini söylesin, benzerini ve biraz üstünü yan yana koysun.</p>
        <div className="mt-6"><TurSecimi buyuk k={k} degistir={degistir} /></div>
        <button type="button" className="dugme-ana mt-3 w-full" onClick={() => void getir(k)}>İlanları Getir</button>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          {sonArama && <Link href={`/?${sonArama}`} className="bag">Son aramandaki kriterlere dön</Link>}
          {!yapistir && <Link href="/yapistir" className="bag">Kendi bulduğun ilanı yapıştır</Link>}
        </div>
        </div>
        <OrnekKarsilastirma />
        </div>
        <NasilCalisir />
        {eksikPencere}
      </div>
    );

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[19rem_1fr]">
      <form onSubmit={(e) => { e.preventDefault(); void getir(k); }} className="pano p-4 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto" aria-label="Arama kriterleri">
        <TurSecimi k={k} degistir={degistir} />
        <div className="mt-4"><KriterAlanlari key={k.tur} k={k} degistir={degistir} /></div>
        <div className="sticky bottom-0 -mx-4 -mb-4 mt-4 border-t border-cizgi bg-yuzey p-4">
          <button type="submit" className="dugme-ana w-full" disabled={yukleniyor || !hazir}>{yukleniyor ? "Getiriliyor…" : "İlanları Getir"}</button>
        </div>
      </form>

      <section aria-label="Sonuçlar" aria-busy={yukleniyor}>
        {yapistir && (
          <p className="mb-4 rounded-lg border border-cizgi bg-yuzey p-3">
            Yalnızca yapıştırdığın {yapistirilan.length} ilan içinde arıyorsun.{" "}
            <Link href="/yapistir" className="bag">İlan ekle veya düzenle</Link>
            {kaynak !== "yapistir" && <> · <Link href={`/?tur=${k.tur}`} className="bag">{kaynak === "demo" ? "Demo ilanlara dön" : "Diğer ilanlara dön"}</Link></>}
          </p>
        )}
        {hata && <div className="mb-4"><Hata mesaj={hata} tekrar={() => void getir(k)} /></div>}

        {gorunen && (
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 ref={baslik} tabIndex={-1} className="text-2xl outline-none">{gorunen.ilanlar.length ? `${sayiYaz(gorunen.ilanlar.length)} ilan` : "Bu kriterlere uyan ilan yok"}</h1>
              <p className="rakam mt-1 text-sm text-soluk">Son güncelleme: {saatYaz(gorunen.guncelleme)}</p>
            </div>
            <div className="flex flex-wrap items-end gap-2">
              <button type="button" className="dugme" disabled={yukleniyor} onClick={() => void getir(k, true)}><Ikon ad="yenile" />Yenile</button>
              {gorunen.ilanlar.length > 1 && (
                <label className="text-sm font-medium"><span className="sr-only">Sırala</span>
                  <select className="girdi" value={aktifSira} onChange={(e) => { setSiralama(e.target.value as Siralama); setSayfa(1); }}>
                    {Object.entries(SIRALAR).filter(([, x]) => !x.tur || x.tur === k.tur).map(([a, x]) => <option key={a} value={a}>{x.ad}</option>)}
                  </select>
                </label>
              )}
            </div>
          </div>
        )}
        {gorunen && gorunen.anahtar !== anahtar && !yukleniyor && (
          <p role="status" className="mb-4 rounded-lg bg-fark p-3">Kriterleri değiştirdin. Aşağıdakiler önceki aramanın sonuçları; yenileri için "İlanları Getir"e bas.</p>
        )}
        {gorunen && gorunen.bilgisiEksik > 0 && (
          <p className="mb-4 text-sm text-soluk">{gorunen.bilgisiEksik} ilan, seçtiğin bir bilgi ilanda yazmadığı için gösterilmedi. Görmek istersen "Bilgisi eksik ilanları da göster"i işaretle.</p>
        )}

        {yukleniyor && !gorunen ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" role="status">
            <span className="sr-only">İlanlar getiriliyor</span>
            {/* biome-ignore lint/suspicious/noArrayIndexKey: sabit sayıda, sırası değişmeyen iskelet */}
            {Array.from({ length: 6 }, (_, i) => <div key={i} className="pano flex h-36 overflow-hidden sm:block sm:h-72"><div className="iskelet h-full w-32 rounded-none sm:h-40 sm:w-full" /><div className="flex-1 space-y-2 p-3"><div className="iskelet h-6 w-2/3" /><div className="iskelet h-4" /><div className="iskelet h-4 w-1/2" /></div></div>)}
          </div>
        ) : !gorunen ? (
          !hata && <div className="rounded-lg border border-dashed border-cizgi-koyu p-8 text-center"><h1 className="text-xl">Kriterlerini seç, ilanları getir</h1><p className="mt-2 text-soluk">Sen "İlanları Getir"e basmadan hiçbir ilan çekilmez.</p></div>
        ) : gorunen.ilanlar.length === 0 ? (
          <div className="pano p-4 sm:p-5">
            {gorunen.gevsetmeler.length ? (
              <>
                <p className="font-medium">Şunlardan birini gevşetirsen ilan çıkıyor:</p>
                <ul className="mt-3 space-y-2">
                  {gorunen.gevsetmeler.map((g) => (
                    <li key={g.etiket}>
                      <button type="button" disabled={yukleniyor} onClick={() => uygula(g)} className="dugme w-full justify-between text-left font-medium"><span>{g.etiket}</span><span className="rakam shrink-0 font-bold">{g.adet} ilan</span></button>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p>{yapistir ? "Yapıştırdığın ilanlarda bu türe ve kriterlere yakın bir ilan yok. Yeni ilan ekleyebilirsin." : "Bir veya iki kriteri gevşetmek de yetmiyor. Birkaç kriteri birden kaldırıp yeniden dene."}</p>
            )}
          </div>
        ) : (
          <>
            <ul className={`grid gap-3 sm:grid-cols-2 xl:grid-cols-3 ${yukleniyor ? "opacity-50" : ""}`}>
              {sirali.slice((s - 1) * SAYFA, s * SAYFA).map((i) => <li key={i.id} className="grid"><IlanKarti ilan={i} kriterler={urldenOku(new URLSearchParams(gorunen.anahtar))} yapistir={yapistir} /></li>)}
            </ul>
            {sayfaSayisi > 1 && (
              <nav aria-label="Sayfalar" className="mt-6 flex items-center justify-center gap-3">
                <button type="button" className="dugme" disabled={s === 1} onClick={() => { setSayfa(s - 1); baslik.current?.focus(); }}>Önceki</button>
                <span className="rakam">{s} / {sayfaSayisi}</span>
                <button type="button" className="dugme" disabled={s === sayfaSayisi} onClick={() => { setSayfa(s + 1); baslik.current?.focus(); }}>Sonraki</button>
              </nav>
            )}
          </>
        )}
      </section>
      {eksikPencere}
    </div>
  );
}
