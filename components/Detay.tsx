"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Ilan } from "@/lib/sema";
import { urldenOku, urlyeYaz } from "@/lib/kriter";
import { alanlar, degerYaz } from "@/lib/alanlar";
import { BELIRTILMEMIS, fiyatYaz, konumYaz, paraYaz } from "@/lib/bicim";
import { gonder, type DetayYaniti, type UstaSonucu } from "@/lib/istemci";
import { useYapistirilan } from "@/lib/yerel";
import { useAnahtar } from "./AnahtarKapisi";
import { Hata, SayiGirdi } from "./girdiler";
import { FiyatCetveli } from "./FiyatCetveli";
import { FavoriDugmesi, Gorsel, temelBilgiler } from "./IlanKarti";
import { KaportaCizimi } from "./KaportaCizimi";
import { Karsilastirma } from "./Karsilastirma";
import { useMagaza } from "./Magaza";
import { Maddeler, UstaNotu } from "./UstaNotu";

const NEDEN = {
  "anahtar-yok": "Yapay zekâ anahtarı tanımlı olmadığı için Usta yorum yazamıyor. İlan bilgilerinden çıkan özet:",
  sinir: "Kısa sürede çok yorum istendi. Bir dakika sonra yeniden deneyebilirsin. Şimdilik ilan bilgilerinden çıkan özet:",
  hata: "Usta'dan geçerli bir yanıt gelmedi. Şimdilik ilan bilgilerinden çıkan özet:",
} as const;
const DEGER = { evet: "Bu farka değer", "hayır": "Bu farka değmez", "duruma göre": "Duruma göre değişir" } as const;
const HANGISI = { secilen: "Baktığın ilanı seçerdim.", benzer: "Benzer ilanı seçerdim.", farketmez: "İkisi arasında belirgin fark yok." } as const;

function Bolum({ id, baslik, children }: { id: string; baslik: string; children: React.ReactNode }) {
  return <section id={id} aria-labelledby={`${id}-b`} className="scroll-mt-4 space-y-3"><h2 id={`${id}-b`} className="text-2xl sm:text-3xl">{baslik}</h2>{children}</section>;
}

function Gorseller({ ilan }: { ilan: Ilan }) {
  const [no, setNo] = useState(0);
  const g = ilan.gorseller;
  return (
    <div>
      <Gorsel src={g[no]} alt={`${ilan.baslik}, görsel ${no + 1}`} className="aspect-[16/10] w-full rounded-[10px]" />
      {g.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto p-1">
          {g.map((s, i) => (
            <button key={s} type="button" onClick={() => setNo(i)} aria-label={`${i + 1}. görseli göster`} aria-current={i === no || undefined} className="shrink-0 rounded-md border-2 border-transparent aria-[current]:border-vurgu">
              <Gorsel src={s} alt="" className="h-14 w-20 rounded" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function TumAlanlar({ ilan }: { ilan: Ilan }) {
  const gruplar = Object.groupBy(alanlar(ilan.tur), (a) => a.grup);
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {Object.entries(gruplar).map(([ad, l]) => (
        <table key={ad} className="pano rakam h-fit w-full table-fixed border-separate border-spacing-0">
          <caption className="px-1 pb-1.5 text-left font-semibold">{ad}</caption>
          <tbody>
            {l!.map((a) => {
              const d = degerYaz(ilan, a);
              return (
                <tr key={a.ad} className="[&:not(:last-child)>*]:border-b [&>*]:border-cizgi">
                  <th scope="row" className="w-2/5 px-3 py-2 text-left align-top font-normal text-soluk">{a.etiket}</th>
                  <td className={`break-words px-3 py-2 ${d === BELIRTILMEMIS ? "text-soluk" : "font-medium"}`}>{d}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ))}
    </div>
  );
}

export function Detay({ id }: { id: string }) {
  const sp = useSearchParams();
  const { kaynak, izinVer, izinliMi, sonuc } = useMagaza();
  const yapistir = kaynak === "yapistir" || sp.get("kaynak") === "yapistir";
  const [yapistirilan] = useYapistirilan();
  const { surum: anahtarSurumu } = useAnahtar();
  const kriterMetni = urlyeYaz(urldenOku(new URLSearchParams(sp)));
  const kriterler = urldenOku(new URLSearchParams(kriterMetni));

  const [veri, setVeri] = useState<DetayYaniti | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [bekle, setBekle] = useState(false);
  const [ek, setEk] = useState<number | undefined>();
  const [usta, setUsta] = useState<UstaSonucu | null>(null);
  const [ustaHatasi, setUstaHatasi] = useState<string | null>(null);
  const [ustaDeneme, setUstaDeneme] = useState(0);
  const surum = useRef(0);
  const baslik = useRef<HTMLHeadingElement>(null);

  const getir = useCallback(async (ekButce: number | null) => {
    const no = ++surum.current;
    setYukleniyor(true); setHata(null); setBekle(false);
    try {
      const y = await gonder<DetayYaniti>("/api/detay", { id, kriterler: urldenOku(new URLSearchParams(kriterMetni)), ekButce, yapistirModu: yapistir, yapistirilan: yapistir ? yapistirilan : [] });
      if (no !== surum.current) return;
      setVeri(y); setEk(y.ekButce);
    } catch (e) {
      if (no === surum.current) setHata((e as Error).message);
    } finally {
      if (no === surum.current) setYukleniyor(false);
    }
  }, [id, kriterMetni, yapistir, yapistirilan]);

  const basladi = useRef(false);
  useEffect(() => {
    if (basladi.current) return;
    basladi.current = true;
    const ilkEk = sp.get("ek") && Number.isFinite(Number(sp.get("ek"))) ? Math.max(0, Number(sp.get("ek"))) : null;
    // Adres çubuğundan açılan sayfa kendiliğinden ilan çekmez, kullanıcının basmasını bekler.
    if (izinliMi(id)) void getir(ilkEk); else { setEk(ilkEk ?? undefined); setBekle(true); }
  }, [getir, id, izinliMi, sp]);

  const ekUygula = () => {
    const u = new URL(location.href);
    if (ek === undefined) u.searchParams.delete("ek"); else u.searchParams.set("ek", String(ek));
    history.replaceState(null, "", u);
    void getir(ek ?? null);
  };

  const { ilan, benzer, ust } = veri ?? { ilan: null, benzer: null, ust: null };
  const ustaVeri = useRef(veri);
  ustaVeri.current = veri;
  const grup = ilan ? `${ilan.id}|${benzer?.ilan.id}|${ust?.ilan.id}` : null;
  // biome-ignore lint/correctness/useExhaustiveDependencies: ustaDeneme ve anahtarSurumu yorumu yeniden istemek için tetikleyicidir
  useEffect(() => {
    const v = ustaVeri.current;
    if (!grup || !v) return;
    const iptal = new AbortController();
    setUsta(null); setUstaHatasi(null);
    gonder<UstaSonucu>("/api/usta", {
      secilen: v.ilan, benzer: v.benzer?.ilan ?? null, ustSecenek: v.ust?.ilan ?? null,
      kriterler: urldenOku(new URLSearchParams(kriterMetni)), ekButce: v.ekButce,
    }, iptal.signal).then(setUsta).catch((e: Error) => { if (!iptal.signal.aborted) setUstaHatasi(e.message); });
    return () => iptal.abort();
  }, [grup, kriterMetni, ustaDeneme, anahtarSurumu]);

  const ilanAdi = ilan?.baslik;
  useEffect(() => { if (ilanAdi) { document.title = `${ilanAdi} · Usta Gözü`; baslik.current?.focus({ preventScroll: true }); } }, [ilanAdi]);

  const kaynakEki = yapistir && kaynak !== "yapistir" ? "yapistir" : undefined;
  const geri = kriterler.fiyatMax ? `/?${urlyeYaz(kriterler, { kaynak: kaynakEki })}` : "/";
  const geriBag = <Link href={geri} className="inline-block py-2 bag">← {sonuc ? "Sonuçlara dön" : "Aramaya dön"}</Link>;

  if (!ilan)
    return (
      <div>
        {geriBag}
        {hata ? <div className="mt-3"><Hata mesaj={hata} tekrar={() => void getir(ek ?? null)} /></div>
          : bekle ? (
            <div className="mt-3 rounded-lg border border-dashed border-cizgi-koyu p-8 text-center">
              <h1 className="text-xl">Bu ilan bağlantıyla açıldı</h1>
              <p className="mt-2 text-soluk">Bilgiler sen isteyince çekilir.</p>
              <button type="button" className="dugme-ana mt-4" onClick={() => { izinVer(id); void getir(ek ?? null); }}>İlanı Getir</button>
            </div>
          ) : (
            <div role="status" className="mt-3 grid gap-6 md:grid-cols-2"><span className="sr-only">İlan getiriliyor</span><div className="iskelet aspect-[16/10]" /><div className="space-y-3"><div className="iskelet h-9 w-1/2" /><div className="iskelet h-6" /><div className="iskelet h-6 w-2/3" /></div></div>
          )}
      </div>
    );

  const yorum = usta?.kaynak === "usta" ? usta.yorum : null;
  const ozet = usta?.kaynak === "kod" ? usta.ozet : null;
  const ustaBekliyor = !usta && !ustaHatasi;
  const cetvel = [
    ...(benzer?.ilan.fiyat != null && benzer.ilan.paraBirimi === ilan.paraBirimi ? [{ ad: "Benzer ilan", ilan: benzer.ilan }] : []),
    ...(ust ? [{ ad: "Üst seçenek", ilan: ust.ilan }] : []),
  ].filter(() => ilan.fiyat !== null);

  return (
    <article className="space-y-10">
      <div>
        {geriBag}
        <div className="mt-2 grid gap-5 md:grid-cols-[3fr_2fr] md:gap-8">
          <Gorseller ilan={ilan} />
          <div>
            <h1 ref={baslik} tabIndex={-1} className="text-2xl outline-none sm:text-3xl">{ilan.baslik}</h1>
            <p className="rakam mt-3 text-4xl font-extrabold [font-stretch:78%] sm:text-5xl">{fiyatYaz(ilan)}</p>
            <p className="mt-2 text-soluk">{konumYaz(ilan)}</p>
            <dl className="rakam mt-5 grid grid-cols-2 border-t border-cizgi">
              {temelBilgiler(ilan).map(([ad, d]) => (
                <div key={ad} className="border-b border-cizgi py-2">
                  <dt className="text-sm text-soluk">{ad}</dt>
                  <dd className={`text-lg ${d === null ? "text-soluk" : "font-semibold"}`}>{d ?? BELIRTILMEMIS}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex flex-wrap gap-2">
              {ilan.kaynakUrl && <a href={ilan.kaynakUrl} target="_blank" rel="noopener noreferrer nofollow" className="dugme">İlanın kendi sayfası ↗<span className="sr-only"> (yeni sekmede açılır)</span></a>}
              <FavoriDugmesi ilan={ilan} yapistir={yapistir} yazili />
            </div>
            {!ilan.kaynakUrl && <p className="mt-3 text-sm text-soluk">{kaynak === "demo" && !yapistir ? "Demo ilan uydurmadır, kendi sayfası yoktur." : "İlanın adresi belirtilmemiş."}</p>}
          </div>
        </div>
      </div>

      <nav aria-label="Bu sayfada" className="flex gap-x-5 overflow-x-auto border-y border-cizgi py-1">
        {[["bilgiler", "İlan bilgileri"], ...(ilan.tur === "araba" ? [["boya", "Boya ve değişen"]] : []), ["aciklama", "Açıklama"], ["usta", "Usta ne diyor?"], ["benzer", "En benzer ilan"], ["ust", "Biraz daha ekle"]].map(([a, ad]) => <a key={a} href={`#${a}`} className="shrink-0 py-2 font-medium text-vurgu underline-offset-4 hover:underline">{ad}</a>)}
      </nav>

      {cetvel.length > 0 && <Bolum id="fiyat" baslik="Fiyatı nerede duruyor?"><div className="pano p-4 sm:p-5"><FiyatCetveli secilen={ilan} adaylar={cetvel} sinir={kriterler.fiyatMax} /></div></Bolum>}

      <Bolum id="bilgiler" baslik="İlan bilgileri"><TumAlanlar ilan={ilan} /></Bolum>
      {ilan.tur === "araba" && <Bolum id="boya" baslik="Boya ve değişen"><div className="pano p-4"><KaportaCizimi araba={ilan} /></div></Bolum>}
      <Bolum id="aciklama" baslik="Açıklama"><p className={`pano max-w-none whitespace-pre-line break-words p-4 ${ilan.aciklama ? "" : "text-soluk"}`}>{ilan.aciklama ?? BELIRTILMEMIS}</p></Bolum>

      <Bolum id="usta" baslik="Usta ne diyor?">
        {ustaHatasi ? <Hata mesaj={ustaHatasi} tekrar={() => setUstaDeneme((n) => n + 1)} />
          : ustaBekliyor ? <UstaNotu baslik="Usta ilana bakıyor…" bekliyor />
          : yorum ? (
            <UstaNotu baslik={yorum.sonSoz}>
              <p>{yorum.secilenYorum.ozet}</p>
              {yorum.secilenYorum.uyarilar.length > 0 && <div className="rounded-md border border-hata bg-hata-zemin p-3"><Maddeler baslik="⚠ Dikkat" liste={yorum.secilenYorum.uyarilar} /></div>}
              <div className="grid gap-3 sm:grid-cols-2">
                <Maddeler baslik="Artıları" liste={yorum.secilenYorum.artilar} />
                <Maddeler baslik="Eksileri" liste={yorum.secilenYorum.eksiler} />
                <Maddeler baslik="Satıcıya sor" liste={yorum.saticiyaSor} />
                <Maddeler baslik="Gitmeden kontrol et" liste={yorum.gitmedenKontrol} />
              </div>
            </UstaNotu>
          ) : usta?.kaynak === "kod" && (
            <UstaNotu baslik="Kısa özet" kod>
              <p>{NEDEN[usta.neden]}</p>
              <Maddeler liste={usta.ozet.secilen} />
              {usta.neden !== "anahtar-yok" && <button type="button" className="dugme" onClick={() => setUstaDeneme((n) => n + 1)}>Usta'ya yeniden sor</button>}
            </UstaNotu>
          )}
      </Bolum>

      <Bolum id="benzer" baslik="En benzer ilan">
        {benzer ? (
          <>
            <Karsilastirma key={benzer.ilan.id} secilen={ilan} aday={benzer.ilan} adayAdi="Benzer ilan" kriterler={kriterler} yapistir={yapistir}
              not={<p><strong className="rakam">%{Math.round(benzer.puan)} benzer.</strong>{benzer.kapsam < 100 && <span className="text-soluk"> İki ilandan birinde yazmayan bilgiler hesaba katılmadı.</span>}</p>} />
            {ustaBekliyor && <UstaNotu baslik="Usta karşılaştırıyor…" bekliyor />}
            {yorum?.benzerYorum && <UstaNotu baslik={HANGISI[yorum.benzerYorum.hangisi]}><p>{yorum.benzerYorum.nedenBenzer} {yorum.benzerYorum.gerekce}</p></UstaNotu>}
            {ozet?.benzer && <UstaNotu baslik="Benzer ilan, baktığın ilana göre" kod><Maddeler liste={ozet.benzer} /></UstaNotu>}
          </>
        ) : <p className="pano p-4">Yeterince benzer ilan yok.</p>}
      </Bolum>

      <Bolum id="ust" baslik="Biraz daha ekle, bunu al">
        <form onSubmit={(e) => { e.preventDefault(); ekUygula(); }} className="flex flex-wrap items-end gap-2">
          <div className="w-72">
            <label htmlFor="ek-butce" className="mb-1 block text-sm font-medium">En fazla ne kadar ekleyebilirsin? (TL)</label>
            <SayiGirdi id="ek-butce" deger={ek} degistir={setEk} yer="Ör. 50.000" />
          </div>
          <button type="submit" className="dugme" disabled={yukleniyor}>{yukleniyor ? "Bakılıyor…" : "Buna göre bul"}</button>
        </form>
        {hata && <Hata mesaj={hata} tekrar={ekUygula} />}
        <div aria-live="polite" aria-busy={yukleniyor} className={`space-y-3 ${yukleniyor ? "opacity-50" : ""}`}>
          {ust ? (
            <>
              <Karsilastirma key={ust.ilan.id} secilen={ilan} aday={ust.ilan} adayAdi="Üst seçenek" kriterler={kriterler} yapistir={yapistir}
                not={
                  <div className="space-y-2">
                    <p className="text-lg"><strong className="rakam">{paraYaz(ust.fiyatFarki, ilan.paraBirimi)} eklersen</strong></p>
                    {ust.butceAsimi > 0 && <p className="w-fit rounded bg-fark px-2 py-1 font-semibold">Bütçeni {paraYaz(ust.butceAsimi)} aşıyor</p>}
                    <div className="grid gap-2 sm:grid-cols-2">
                      <Maddeler baslik="Kazancın" liste={ust.kazanc} />
                      <Maddeler baslik="Kaybın" liste={ust.kayip.length ? ust.kayip : ["Fiyat farkı dışında ilan bilgilerinde belirgin eksi yok"]} />
                    </div>
                  </div>
                } />
              {ustaBekliyor && <UstaNotu baslik="Usta tartıyor…" bekliyor />}
              {yorum?.ustSecenekYorum && (
                <UstaNotu baslik={yorum.ustSecenekYorum.baslik}>
                  <p><strong>{DEGER[yorum.ustSecenekYorum.degerMi]}.</strong> {yorum.ustSecenekYorum.gerekce}</p>
                  <div className="grid gap-3 sm:grid-cols-2"><Maddeler baslik="Ne kazanırsın" liste={yorum.ustSecenekYorum.kazanc} /><Maddeler baslik="Neyi göze alırsın" liste={yorum.ustSecenekYorum.kayip} /></div>
                </UstaNotu>
              )}
              {ozet?.ust && <UstaNotu baslik="Üst seçenek, baktığın ilana göre" kod><Maddeler liste={ozet.ust} /></UstaNotu>}
            </>
          ) : <p className="pano p-4">{ilan.fiyat === null ? "Baktığın ilanın fiyatı belirtilmediği için üst seçenek hesaplanamıyor." : "Bu bütçe farkına değecek ilan bulamadım."}</p>}
        </div>
      </Bolum>
    </article>
  );
}
