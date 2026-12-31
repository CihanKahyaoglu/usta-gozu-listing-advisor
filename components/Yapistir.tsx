"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Ilan } from "@/lib/sema";
import type { Taslak } from "@/lib/ai/ayikla-kod";
import { fiyatYaz, konumYaz } from "@/lib/bicim";
import { gonder } from "@/lib/istemci";
import { useHazir, useYapistirilan } from "@/lib/yerel";
import { IlanFormu } from "./IlanFormu";
import { IlanBaglantisi } from "./IlanKarti";
import { Hata } from "./girdiler";

interface Yanit { taslak: Taslak; notlar: string[]; yontem: "yapay-zeka" | "kod"; neden?: "anahtar-yok" | "sinir" | "hata" }
const NEDEN = {
  "anahtar-yok": "Yapay zekâ anahtarı tanımlı olmadığı için metin etiketlerine göre ayrıldı.",
  sinir: "Kısa sürede çok istek geldiği için metin yapay zekâ yerine etiketlerine göre ayrıldı.",
  hata: "Yapay zekâ yanıt veremediği için metin etiketlerine göre ayrıldı.",
};
const kaydedilemedi = "İlan kaydedilemedi. Tarayıcının depolaması dolu veya kapalı olabilir.";

export function Yapistir() {
  const [liste, yaz] = useYapistirilan();
  const hazir = useHazir();
  const [metin, setMetin] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [form, setForm] = useState<{ taslak: Taslak; id: string; notlar: string[]; yeni: boolean } | null>(null);
  const [silinen, setSilinen] = useState<{ ilan: Ilan; sira: number } | null>(null);
  const [bilgi, setBilgi] = useState<string | null>(null);
  const formBaslik = useRef<HTMLHeadingElement>(null);
  const formId = form?.id;
  useEffect(() => { if (formId) { formBaslik.current?.focus(); formBaslik.current?.scrollIntoView({ block: "start" }); } }, [formId]);

  const cevir = async (e: React.FormEvent) => {
    e.preventDefault();
    if (yukleniyor) return;
    if (metin.trim().length < 20) return setHata("İlanın metnini yapıştır. En az birkaç satır gerekiyor.");
    setYukleniyor(true); setHata(null); setBilgi(null);
    try {
      const y = await gonder<Yanit>("/api/ayikla", { metin });
      setForm({ taslak: y.taslak, id: `y-${crypto.randomUUID()}`, yeni: true, notlar: [...(y.neden ? [NEDEN[y.neden]] : []), ...y.notlar] });
    } catch (x) { setHata((x as Error).message); } finally { setYukleniyor(false); }
  };
  const kaydet = (i: Ilan): string | null => {
    const var_ = liste.some((x) => x.id === i.id);
    if (!var_ && liste.length >= 200) return "En fazla 200 ilan saklanabilir. Önce listeden birkaçını sil.";
    if (!yaz(var_ ? liste.map((x) => (x.id === i.id ? i : x)) : [i, ...liste])) return kaydedilemedi;
    setForm(null); setBilgi(`"${i.baslik}" kaydedildi.`);
    if (!var_) setMetin("");
    return null;
  };
  const sayi = (t: Ilan["tur"]) => liste.filter((i) => i.tur === t).length;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl">İlan yapıştır</h1>
        <p className="mt-2 text-soluk">Kendi açtığın ilanın sayfasındaki metni kopyalayıp buraya yapıştır. Bilgileri forma ayıralım, sen kontrol edip kaydet. İlanlar bu tarayıcıda durur.</p>
      </div>
      {!form && (
        <form onSubmit={cevir} className="pano space-y-3 p-4 sm:p-5">
          <label htmlFor="metin" className="block font-medium">İlanın metni</label>
          <textarea id="metin" rows={10} maxLength={30000} className="girdi" value={metin} onChange={(e) => setMetin(e.target.value)} placeholder={"Marka: Fiat\nSeri: Egea\nYıl: 2019\nKM: 98.500\n…"} />
          <p className="text-sm text-soluk">Satıcı adı ve telefonu alınmaz, metinde varsa silinir.</p>
          {hata && <Hata mesaj={hata} />}
          <button type="submit" className="dugme-ana" disabled={yukleniyor || !hazir}>{yukleniyor ? "Forma ayrılıyor…" : "Metni forma çevir"}</button>
        </form>
      )}
      <p role="status" className={bilgi ? "rounded-lg bg-usta p-3" : "sr-only"}>{bilgi}</p>
      {form && (
        <section className="space-y-3">
          <h2 ref={formBaslik} tabIndex={-1} className="scroll-mt-4 text-2xl outline-none">{form.yeni ? "Kontrol et ve kaydet" : "İlanı düzenle"}</h2>
          <div className="rounded-lg bg-fark p-3">
            {form.notlar.length > 0 && <ul className="mb-2 list-disc space-y-1 pl-5">{form.notlar.map((n) => <li key={n}>{n}</li>)}</ul>}
            <p>Metinde bulunmayan alanlar boş. Bilmediğini boş bırak, tahminle doldurma.</p>
          </div>
          <IlanFormu key={form.id} taslak={form.taslak} id={form.id} kaydet={kaydet} vazgec={() => setForm(null)} />
        </section>
      )}
      <section>
        <h2 className="text-2xl">Yapıştırdıkların ({liste.length})</h2>
        {liste.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {sayi("araba") > 0 && <Link href="/?tur=araba&kaynak=yapistir" className="dugme">{sayi("araba")} araba içinde ara</Link>}
            {sayi("ev") > 0 && <Link href="/?tur=ev&kaynak=yapistir" className="dugme">{sayi("ev")} ev içinde ara</Link>}
          </div>
        )}
        {silinen && (
          <p role="status" className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-fark p-3">
            <span>"{silinen.ilan.baslik}" silindi.</span>
            <button type="button" className="dugme" onClick={() => { const y = [...liste]; y.splice(silinen.sira, 0, silinen.ilan); if (yaz(y)) setSilinen(null); }}>Geri al</button>
          </p>
        )}
        {liste.length === 0 ? (
          <p className="mt-3 rounded-lg border border-dashed border-cizgi-koyu p-6 text-center text-soluk">Henüz ilan eklemedin. Karşılaştırma için aynı türden en az iki ilan gerekir.</p>
        ) : (
          <ul className="pano mt-3 divide-y divide-cizgi">
            {liste.map((i, sira) => (
              <li key={i.id} className="flex flex-wrap items-center gap-3 p-3">
                <div className="min-w-0 flex-1 basis-56">
                  <IlanBaglantisi id={i.id} yapistir kriterler={i.tur === "ev" ? { tur: "ev", islem: i.islem ?? undefined } : { tur: "araba" }} className="bag">{i.baslik}</IlanBaglantisi>
                  <p className="rakam text-sm text-soluk">{fiyatYaz(i)} · {konumYaz(i)}</p>
                </div>
                <button type="button" className="dugme" aria-label={`Düzenle: ${i.baslik}`} onClick={() => { setBilgi(null); setForm({ taslak: { ...i }, id: i.id, notlar: [], yeni: false }); }}>Düzenle</button>
                <button type="button" className="dugme" aria-label={`Sil: ${i.baslik}`} onClick={() => { if (yaz(liste.filter((x) => x.id !== i.id))) setSilinen({ ilan: i, sira }); }}>Sil</button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
