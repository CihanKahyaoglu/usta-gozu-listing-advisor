"use client";
import type { Kriterler } from "@/lib/sema";
import type { Zorunlu } from "@/lib/kriter";
import { turDegistir } from "@/lib/kriter";
import { sade } from "@/lib/bicim";
import * as S from "@/lib/secenekler";
import { Aralik, Etiketli, Isaret, Onerili, SayiGirdi, Secim } from "./girdiler";
import { Ikon } from "./Ikon";

interface Ozellik { k: Kriterler; degistir: (yeni: Kriterler) => void }
const bul = (kayit: Record<string, string[]>, ad?: string) =>
  (ad && Object.entries(kayit).find(([a]) => sade(a) === sade(ad))?.[1]) || [];

export function TurSecimi({ k, degistir, buyuk }: Ozellik & { buyuk?: boolean }) {
  return (
    <fieldset>
      <legend className={buyuk ? "sr-only" : "mb-1 text-sm font-medium"}>Araba mı, ev mi?</legend>
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {([["araba", "Araba"], ["ev", "Ev"]] as const).map(([d, ad]) => (
          <button key={d} type="button" aria-pressed={k.tur === d} onClick={() => degistir(turDegistir(k, d))}
            className={`dugme aria-pressed:border-vurgu aria-pressed:bg-vurgu aria-pressed:text-vurgu-ust ${buyuk ? "min-h-32 flex-col text-2xl" : ""}`}>
            <Ikon ad={d} className={buyuk ? "size-12" : "size-5"} />{ad}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Zorunlu kriterin tek başına alanı; hem formda hem eksik kriter adımında kullanılır. */
export function ZorunluAlan({ ad, k, degistir }: Ozellik & { ad: Zorunlu }) {
  if (ad === "tur") return <TurSecimi k={k} degistir={degistir} />;
  if (ad === "islem")
    return <Etiketli etiket="Satılık mı, kiralık mı?" zorunlu>{(id) => <Secim id={id} bos="Seç" secenekler={[["satılık", "Satılık"], ["kiralık", "Kiralık"]]} deger={k.islem} degistir={(v) => degistir({ ...k, islem: v as Kriterler["islem"] })} />}</Etiketli>;
  if (ad === "il")
    return <Etiketli etiket="İl" zorunlu={k.tur === "ev"}>{(id) => <Onerili id={id} yer={k.tur === "ev" ? "Ör. Ankara" : "Farketmez"} secenekler={S.ILLER} deger={k.il} degistir={(il) => degistir({ ...k, il, ilce: undefined, mahalle: undefined })} />}</Etiketli>;
  return <Etiketli etiket="En yüksek fiyat (TL)" zorunlu>{(id) => <SayiGirdi id={id} yer={k.islem === "kiralık" ? "Ör. 40.000" : k.tur === "ev" ? "Ör. 8.000.000" : "Ör. 1.250.000"} deger={k.fiyatMax} degistir={(fiyatMax) => degistir({ ...k, fiyatMax })} />}</Etiketli>;
}

/** Kapalıyken de içinde seçim olduğu görünsün. */
function Grup({ baslik, secili, children }: { baslik: string; secili: number; children: React.ReactNode }) {
  return (
    <details className="group border-t border-cizgi pt-3">
      <summary className="flex min-h-10 list-none items-center gap-2 font-semibold [&::-webkit-details-marker]:hidden">
        {baslik}
        {secili > 0 && <span className="text-sm font-medium text-vurgu">{secili} seçili</span>}
        <svg viewBox="0 0 12 12" className="ml-auto size-3 group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M1 4l5 5 5-5" /></svg>
      </summary>
      {children}
    </details>
  );
}

export function KriterAlanlari({ k, degistir }: Ozellik) {
  const d = (x: Partial<Kriterler>) => degistir({ ...k, ...x });
  const ters = k.fiyatMin !== undefined && k.fiyatMax !== undefined && k.fiyatMin > k.fiyatMax;
  const fiyat = (
    <>
      <ZorunluAlan ad="fiyatMax" k={k} degistir={degistir} />
      <div>
        <Etiketli etiket="En düşük fiyat (TL)">{(id) => <SayiGirdi id={id} yer="Farketmez" gecersiz={ters} deger={k.fiyatMin} degistir={(fiyatMin) => d({ fiyatMin })} />}</Etiketli>
        {ters && <p className="mt-1 text-sm text-hata">En düşük fiyat, en yüksek fiyattan büyük olamaz.</p>}
      </div>
    </>
  );
  const konum = (
    <>
      <ZorunluAlan ad="il" k={k} degistir={degistir} />
      <Etiketli etiket="İlçe">{(id) => <Onerili id={id} secenekler={bul(S.ILCELER, k.il)} deger={k.ilce} degistir={(ilce) => d({ ilce, mahalle: undefined })} />}</Etiketli>
    </>
  );
  const durum = <Etiketli etiket="Durum">{(id) => <Secim id={id} secenekler={[["sıfır", "Sıfır"], ["ikinci el", "İkinci el"]]} deger={k.durum} degistir={(v) => d({ durum: v as Kriterler["durum"] })} />}</Etiketli>;
  const eksik = <Isaret etiket="Bilgisi eksik ilanları da göster" deger={k.eksikDahil} degistir={(eksikDahil) => d({ eksikDahil })} />;
  const say = (...l: (keyof Kriterler)[]) => l.filter((a) => k[a] !== undefined).length;
  const secim = (etiket: string, ad: "yakit" | "vites" | "kasaTipi" | "konutTipi" | "odaSayisi" | "isitma", l: string[]) =>
    <Etiketli etiket={etiket}>{(id) => <Secim id={id} secenekler={l} deger={k[ad]} degistir={(v) => d({ [ad]: v })} />}</Etiketli>;

  if (k.tur === "araba")
    return (
      <div className="space-y-4">
        {fiyat}
        <Etiketli etiket="Marka">{(id) => <Onerili id={id} secenekler={Object.keys(S.SERILER)} deger={k.marka} degistir={(marka) => d({ marka, seri: undefined })} />}</Etiketli>
        <Etiketli etiket="Seri">{(id) => <Onerili id={id} secenekler={bul(S.SERILER, k.marka)} deger={k.seri} degistir={(seri) => d({ seri })} />}</Etiketli>
        <Aralik etiket="Yıl" duz az={k.yilMin} cok={k.yilMax} degistir={(yilMin, yilMax) => d({ yilMin, yilMax })} />
        <Aralik etiket="Kilometre" az={k.kmMin} cok={k.kmMax} degistir={(kmMin, kmMax) => d({ kmMin, kmMax })} />
        <Grup baslik="Konum ve durum" secili={say("il", "ilce", "durum")}><div className="space-y-4 pt-2">{konum}{durum}</div></Grup>
        <Grup baslik="Yakıt, vites, kasa" secili={say("yakit", "vites", "kasaTipi")}><div className="space-y-4 pt-2">{secim("Yakıt", "yakit", S.YAKITLAR)}{secim("Vites", "vites", S.VITESLER)}{secim("Kasa tipi", "kasaTipi", S.KASALAR)}</div></Grup>
        <Grup baslik="Boya ve hasar" secili={say("boyaliMax", "degisenMax", "agirHasarsiz")}>
          <div className="space-y-4 pt-2">
            <Etiketli etiket="En fazla boyalı parça">{(id) => <SayiGirdi id={id} yer="Farketmez" deger={k.boyaliMax} degistir={(boyaliMax) => d({ boyaliMax })} />}</Etiketli>
            <Etiketli etiket="En fazla değişen parça">{(id) => <SayiGirdi id={id} yer="Farketmez" deger={k.degisenMax} degistir={(degisenMax) => d({ degisenMax })} />}</Etiketli>
            <Isaret etiket="Ağır hasar kaydı olmasın" deger={k.agirHasarsiz} degistir={(agirHasarsiz) => d({ agirHasarsiz })} />
          </div>
        </Grup>
        {eksik}
      </div>
    );
  return (
    <div className="space-y-4">
      <ZorunluAlan ad="islem" k={k} degistir={degistir} />
      {konum}
      <Etiketli etiket="Mahalle">{(id) => <Onerili id={id} secenekler={bul(S.MAHALLELER, k.ilce)} deger={k.mahalle} degistir={(mahalle) => d({ mahalle })} />}</Etiketli>
      {fiyat}
      {secim("Oda sayısı", "odaSayisi", S.ODALAR)}
      <Aralik etiket="Net m²" az={k.netMin} cok={k.netMax} degistir={(netMin, netMax) => d({ netMin, netMax })} />
      <Grup baslik="Bina ve daire" secili={say("konutTipi", "yasMin", "yasMax", "durum", "kat", "isitma", "esya")}>
        <div className="space-y-4 pt-2">
          {secim("Konut tipi", "konutTipi", S.KONUT_TIPLERI)}
          <Aralik etiket="Bina yaşı" duz az={k.yasMin} cok={k.yasMax} degistir={(yasMin, yasMax) => d({ yasMin, yasMax })} />
          {durum}
          <Etiketli etiket="Bulunduğu kat">{(id) => <Secim id={id} secenekler={[["giris", "Giriş ve altı"], ["1-3", "1 – 3"], ["4-7", "4 – 7"], ["8+", "8 ve üstü"]]} deger={k.kat} degistir={(v) => d({ kat: v as Kriterler["kat"] })} />}</Etiketli>
          {secim("Isıtma", "isitma", S.ISITMALAR)}
          <Etiketli etiket="Eşya">{(id) => <Secim id={id} secenekler={[["evet", "Eşyalı"], ["hayir", "Eşyasız"]]} deger={k.esya} degistir={(v) => d({ esya: v as Kriterler["esya"] })} />}</Etiketli>
        </div>
      </Grup>
      <Grup baslik="Olmazsa olmazlar" secili={say("krediyeUygun", "siteIcinde", "asansor", "otopark")}>
        <div className="pt-1">
          <Isaret etiket="Krediye uygun" deger={k.krediyeUygun} degistir={(krediyeUygun) => d({ krediyeUygun })} />
          <Isaret etiket="Site içinde" deger={k.siteIcinde} degistir={(siteIcinde) => d({ siteIcinde })} />
          <Isaret etiket="Asansör" deger={k.asansor} degistir={(asansor) => d({ asansor })} />
          <Isaret etiket="Otopark" deger={k.otopark} degistir={(otopark) => d({ otopark })} />
        </div>
      </Grup>
      {eksik}
    </div>
  );
}
