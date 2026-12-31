"use client";
import { useState } from "react";
import { IlanSema, type Ilan, type Tur } from "@/lib/sema";
import { alanlar, type Alan } from "@/lib/alanlar";
import { bosTaslak, type Taslak } from "@/lib/ai/ayikla-kod";
import { sade } from "@/lib/bicim";
import * as S from "@/lib/secenekler";
import { Etiketli, Onerili, SayiGirdi, Secim } from "./girdiler";

function ParcaAlani({ alan, deger, degistir }: { alan: Alan; deger: string[] | null; degistir: (d: string[] | null) => void }) {
  const [varMi, setVarMi] = useState((deger?.length ?? 0) > 0);
  const hal = varMi ? "var" : deger === null ? "" : "yok";
  const diger = (deger ?? []).filter((p) => !S.PARCALAR.includes(p));
  return (
    <fieldset className="sm:col-span-2">
      <legend className="mb-1 text-sm font-medium">{alan.etiket}</legend>
      <select className="girdi sm:max-w-xs" aria-label={alan.etiket} value={hal}
        onChange={(e) => { const v = e.target.value; setVarMi(v === "var"); degistir(v === "yok" ? [] : null); }}>
        <option value="">Belirtilmemiş</option><option value="yok">Yok</option><option value="var">Var, parça seç</option>
      </select>
      {varMi && (
        <div className="mt-2 grid grid-cols-2 gap-x-3 sm:grid-cols-3">
          {[...S.PARCALAR, "Direk", "Şasi", "Podye", ...diger.filter((p) => !["Direk", "Şasi", "Podye"].includes(p))].map((p) => (
            <label key={p} className="flex min-h-10 items-center gap-2 text-sm">
              <input type="checkbox" className="size-5 accent-vurgu" checked={deger?.includes(p) ?? false}
                onChange={(e) => { const y = e.target.checked ? [...(deger ?? []), p] : (deger ?? []).filter((x) => x !== p); degistir(y.length ? y : null); }} />
              {p}
            </label>
          ))}
        </div>
      )}
    </fieldset>
  );
}

export function IlanFormu({ taslak, id, kaydet, vazgec }: { taslak: Taslak; id: string; kaydet: (i: Ilan) => string | null; vazgec: () => void }) {
  const [v, setV] = useState<Taslak>(taslak);
  const [hata, setHata] = useState<string | null>(null);
  const koy = (ad: string, d: unknown) => setV((o) => ({ ...o, [ad]: d === undefined || d === "" ? null : d }));
  const metin = (ad: string) => (v[ad] as string | null) ?? undefined;

  const gonder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!v.tur) return setHata("Bunun araba mı ev mi olduğunu seç.");
    if (!v.baslik) return setHata("İlana bir başlık yaz.");
    // Adresi "www." ile yazana takılmasın.
    const url = metin("kaynakUrl")?.trim();
    const s = IlanSema.safeParse({ ...v, id, gorseller: v.gorseller ?? [], kaynakUrl: url ? (/^https?:\/\//i.test(url) ? url : `https://${url}`) : null });
    if (!s.success) {
      const ad = String(s.error.issues[0].path[0] ?? "");
      const etiket = alanlar(v.tur).find((a) => a.ad === ad)?.etiket ?? { baslik: "Başlık", aciklama: "Açıklama", kaynakUrl: "İlan adresi" }[ad] ?? ad;
      return setHata(`"${etiket}" alanındaki değer geçerli değil. Düzelt ya da boş bırak.`);
    }
    setHata(kaydet(s.data));
  };

  const girdi = (a: Alan) => {
    if (a.tip === "parca") return <ParcaAlani key={a.ad} alan={a} deger={(v[a.ad] as string[] | null) ?? null} degistir={(d) => koy(a.ad, d)} />;
    return (
      <Etiketli key={a.ad} etiket={a.etiket + (a.birim ? ` (${a.birim})` : "")}>
        {(gid) => {
          const d = v[a.ad];
          if (a.tip === "evet") return <Secim id={gid} bos="Belirtilmemiş" secenekler={[["1", "Evet"], ["0", "Hayır"]]} deger={d === null || d === undefined ? undefined : d ? "1" : "0"} degistir={(x) => koy(a.ad, x === undefined ? null : x === "1")} />;
          if (a.tip === "tarih") return <input id={gid} type="date" className="girdi" value={metin(a.ad) ?? ""} onChange={(e) => koy(a.ad, e.target.value)} />;
          if (a.tip === "sayi" || a.tip === "para" || a.tip === "yil") return <SayiGirdi id={gid} duz={a.tip === "yil"} yer="Belirtilmemiş" deger={d as number | null} degistir={(n) => koy(a.ad, n)} />;
          if (a.kapali) return <Secim id={gid} bos="Belirtilmemiş" secenekler={a.secenekler ?? []} deger={metin(a.ad)} degistir={(x) => koy(a.ad, x)} />;
          const oneriler = a.ad === "ilce" ? Object.entries(S.ILCELER).find(([il]) => sade(il) === sade(metin("il") ?? ""))?.[1] ?? [] : a.secenekler ?? [];
          return <Onerili id={gid} yer="Belirtilmemiş" secenekler={oneriler} deger={metin(a.ad)} degistir={(x) => koy(a.ad, x)} />;
        }}
      </Etiketli>
    );
  };

  return (
    <form onSubmit={gonder} className="pano space-y-6 p-4 sm:p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Etiketli etiket="Tür" zorunlu>{(gid) => <Secim id={gid} bos="Seç" secenekler={[["araba", "Araba"], ["ev", "Ev"]]} deger={v.tur ?? undefined} degistir={(t) => setV((o) => ({ ...bosTaslak((t as Tur) ?? null), ...Object.fromEntries(Object.entries(o).filter(([, d]) => d !== null)), tur: (t as Tur) ?? null }))} />}</Etiketli>
        <Etiketli etiket="Başlık" zorunlu>{(gid) => <input id={gid} className="girdi" maxLength={300} value={metin("baslik") ?? ""} onChange={(e) => koy("baslik", e.target.value)} />}</Etiketli>
        <div className="sm:col-span-2"><Etiketli etiket="İlan adresi">{(gid) => <input id={gid} className="girdi" inputMode="url" maxLength={2000} placeholder="Belirtilmemiş" value={metin("kaynakUrl") ?? ""} onChange={(e) => koy("kaynakUrl", e.target.value)} />}</Etiketli></div>
      </div>
      {v.tur && Object.entries(Object.groupBy(alanlar(v.tur), (a) => a.grup)).map(([ad, l]) => (
        <fieldset key={`${v.tur}-${ad}`} className="border-t border-cizgi pt-4">
          <legend className="pr-3 text-lg font-bold">{ad}</legend>
          <div className="grid gap-4 sm:grid-cols-2">{l!.map(girdi)}</div>
        </fieldset>
      ))}
      <Etiketli etiket="Açıklama">{(gid) => <textarea id={gid} rows={5} maxLength={20000} className="girdi" placeholder="Belirtilmemiş" value={metin("aciklama") ?? ""} onChange={(e) => koy("aciklama", e.target.value)} />}</Etiketli>
      {hata && <p role="alert" className="rounded-md bg-hata-zemin p-3 font-medium text-hata">{hata}</p>}
      <div className="flex flex-wrap gap-2"><button type="submit" className="dugme-ana">İlanı kaydet</button><button type="button" className="dugme" onClick={vazgec}>Vazgeç</button></div>
    </form>
  );
}
