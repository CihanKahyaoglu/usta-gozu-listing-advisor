import { Ikon } from "./Ikon";

export const YZ_UYARISI = "Yapay zekâ yorumudur, ekspertiz veya resmî değerleme yerine geçmez.";

/** Usta'nın sözü: ilan verisinden ayrılsın diye konuşma balonu biçiminde. */
export function UstaNotu({ baslik, children, kod, bekliyor }: { baslik: string; children?: React.ReactNode; kod?: boolean; bekliyor?: boolean }) {
  return (
    <div className="flex gap-3" aria-busy={bekliyor}>
      <span className="mt-1 grid size-10 shrink-0 place-items-center rounded-full bg-vurgu text-vurgu-ust"><Ikon ad="usta" className="size-6" /></span>
      <div className="relative min-w-0 flex-1 rounded-xl border border-usta-cizgi bg-usta p-4 before:absolute before:-left-[7px] before:top-4 before:size-3 before:rotate-45 before:border-b before:border-l before:border-usta-cizgi before:bg-usta">
        <h3 className="mb-2 font-bold">{baslik}</h3>
        {bekliyor ? (
          <div role="status" className="space-y-2"><span className="sr-only">Usta ilana bakıyor</span><div className="iskelet h-4" /><div className="iskelet h-4 w-5/6" /><div className="iskelet h-4 w-2/3" /></div>
        ) : (
          <>
            <div className="space-y-3">{children}</div>
            <p className="mt-3 border-t border-usta-cizgi pt-2 text-xs text-soluk">{kod ? "Bu özet yapay zekâ kullanılmadan, ilan bilgilerinden hesaplandı. Ekspertiz veya resmî değerleme yerine geçmez." : YZ_UYARISI}</p>
          </>
        )}
      </div>
    </div>
  );
}

export function Maddeler({ baslik, liste }: { baslik?: string; liste: string[] }) {
  if (!liste.length) return null;
  return (
    <div>
      {baslik && <h4 className="font-semibold">{baslik}</h4>}
      {/* biome-ignore lint/suspicious/noArrayIndexKey: salt okunur liste, maddeler tekrar edebilir */}
      <ul className="list-disc space-y-1 pl-5">{liste.map((m, i) => <li key={i}>{m}</li>)}</ul>
    </div>
  );
}
