"use client";
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import { gonder } from "@/lib/istemci";
import type { AnahtarDurumu } from "@/lib/sunucu/anahtar";

interface Baglam {
  ac: () => void;
  /** Anahtar her değiştiğinde artar; açık sayfadaki Usta yorumu yeniden istenir. */
  surum: number;
}
const AnahtarBaglami = createContext<Baglam>({ ac: () => {}, surum: 0 });
export const useAnahtar = () => useContext(AnahtarBaglami);

function Pencere({ durum, zorunlu, bitti, kapat }: {
  durum: AnahtarDurumu; zorunlu: boolean; bitti: (d: AnahtarDurumu, degisti: boolean) => void; kapat: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [anahtar, setAnahtar] = useState("");
  const [bekliyor, setBekliyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const kimlik = useId();
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  const yolla = async (govde: object, degisti: boolean) => {
    if (bekliyor) return;
    setBekliyor(true);
    setHata(null);
    try {
      bitti((await gonder<{ durum: AnahtarDurumu }>("/api/anahtar", govde)).durum, degisti);
    } catch (e) {
      setHata((e as Error).message);
      setBekliyor(false);
    }
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${kimlik}-b`}
      // Açılıştaki ekran iki seçenekten biri seçilmeden kapanmaz (tarayıcı ikinci Esc'i engelletmediği için onClose da bakar).
      onCancel={(e) => { if (zorunlu) e.preventDefault(); }}
      onClose={() => { if (zorunlu) ref.current?.showModal(); else kapat(); }}
      className="w-[min(28rem,calc(100vw-2rem))] rounded-xl bg-yuzey p-5 text-metin"
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!anahtar.trim()) setHata("Anahtarını yaz ya da anahtarsız devam et.");
          else void yolla({ anahtar }, true);
        }}
      >
        <h2 id={`${kimlik}-b`} className="text-xl">Usta'nın yorum yazması için API anahtarı</h2>
        <p className="text-soluk">Anahtarsız da kullanabilirsin; Usta'nın yorumu yerine ilan bilgilerinden hesaplanan kısa özet görünür.</p>
        {durum !== "yok" && (
          <p className="rounded-md bg-usta p-3">{durum === "kullanici" ? "Şu an senin kaydettiğin anahtar kullanılıyor." : "Şu an sunucuda tanımlı anahtar kullanılıyor. Kendi anahtarını yazarsan onun yerine geçer."}</p>
        )}
        <div>
          <label htmlFor={kimlik} className="mb-1 block text-sm font-medium">API anahtarı</label>
          <input id={kimlik} type="password" className="girdi" autoComplete="off" spellCheck={false} maxLength={1000} value={anahtar}
            aria-invalid={hata ? true : undefined} aria-describedby={`${kimlik}-a`} onChange={(e) => setAnahtar(e.target.value)} />
          <p id={`${kimlik}-a`} className="mt-1 text-sm text-soluk">Bu tarayıcıda, sayfadaki kodun okuyamadığı bir çerezde saklanır. Yorum ücretleri anahtarın hesabına yazılır.</p>
        </div>
        {hata && <p role="alert" className="rounded-md bg-hata-zemin p-3 font-medium text-hata">{hata}</p>}
        <div className="flex flex-wrap gap-2">
          <button type="submit" className="dugme-ana flex-1" disabled={bekliyor}>{bekliyor ? "Denetleniyor…" : "Tamam"}</button>
          {zorunlu
            ? <button type="button" className="dugme" disabled={bekliyor} onClick={() => void yolla({ anahtarsiz: true }, false)}>API anahtarsız devam et</button>
            : <button type="button" className="dugme" onClick={() => ref.current?.close()}>Vazgeç</button>}
        </div>
        {!zorunlu && durum === "kullanici" && (
          <button type="button" className="font-medium text-hata underline underline-offset-4" disabled={bekliyor} onClick={() => void yolla({ sil: true }, true)}>Kayıtlı anahtarımı sil</button>
        )}
      </form>
    </dialog>
  );
}

/** Başlangıç durumu sunucudan gelir; tarayıcıda ayrıca okunmaz, böylece ilk çizim iki tarafta aynıdır. */
export function AnahtarKapisi({ ilkDurum, sor, children }: { ilkDurum: AnahtarDurumu; sor: boolean; children: React.ReactNode }) {
  const [durum, setDurum] = useState(ilkDurum);
  const [pencere, setPencere] = useState<"zorunlu" | "istege-bagli" | null>(sor ? "zorunlu" : null);
  const [surum, setSurum] = useState(0);
  const ac = useCallback(() => setPencere("istege-bagli"), []);
  const deger = useMemo(() => ({ ac, surum }), [ac, surum]);
  return (
    <AnahtarBaglami value={deger}>
      {children}
      {pencere && (
        <Pencere durum={durum} zorunlu={pencere === "zorunlu"} kapat={() => setPencere(null)}
          bitti={(d, degisti) => { setDurum(d); setPencere(null); if (degisti) setSurum((s) => s + 1); }} />
      )}
    </AnahtarBaglami>
  );
}
