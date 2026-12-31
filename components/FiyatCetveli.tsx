import type { Ilan } from "@/lib/sema";
import { paraYaz } from "@/lib/bicim";
import { cetvelKur } from "@/lib/cetvel";

/** Baktığın ilan ile önerilenleri aynı fiyat ölçeğinde gösterir. */
export function FiyatCetveli({ secilen, adaylar, sinir }: {
  secilen: Pick<Ilan, "fiyat" | "paraBirimi">; adaylar: { ad: string; ilan: Pick<Ilan, "fiyat" | "paraBirimi"> }[]; sinir?: number;
}) {
  const c = cetvelKur(secilen, adaylar, sinir);
  if (!c) return null;
  const para = (n: number) => paraYaz(n, secilen.paraBirimi);
  return (
    <div className="rakam">
      <ul>
        {c.noktalar.map((n) => (
          <li key={n.ad} className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 sm:grid-cols-[8.5rem_1fr_9.5rem] sm:items-stretch">
            <span className={`sm:self-center ${n.secilen ? "font-bold" : "font-medium"}`}>{n.ad}</span>
            <span aria-hidden="true" className="relative order-last col-span-2 h-9 sm:order-none sm:col-span-1 sm:h-14">
              <span className="absolute inset-x-0 top-1/2 h-px bg-cizgi" />
              {c.sinirYeri !== null && <span className="absolute inset-y-0 border-l-2 border-dashed border-cizgi-koyu" style={{ left: `${c.sinirYeri}%` }} />}
              {!n.secilen && <span className="absolute top-1/2 h-1.5 -translate-y-1/2 bg-vurgu/35" style={{ left: `${Math.min(n.yer, c.secilenYer)}%`, width: `${Math.abs(n.yer - c.secilenYer)}%` }} />}
              <span className={`absolute top-1/2 h-7 w-2 -translate-x-1/2 -translate-y-1/2 rounded-[2px] ${n.secilen ? "bg-ibre outline-1 outline-metin/50" : "bg-vurgu"}`} style={{ left: `${n.yer}%` }} />
            </span>
            <span className="text-right sm:self-center">
              <span className="block text-lg font-bold leading-tight">{para(n.fiyat)}</span>
              {!n.secilen && <span className="block text-sm text-soluk">{n.fark === 0 ? "aynı fiyat" : `${para(Math.abs(n.fark))} ${n.fark > 0 ? "fazla" : "az"}`}</span>}
            </span>
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="cetvel h-4 sm:ml-[9.5rem] sm:mr-[10.5rem]" />
      {c.sinirYeri !== null && sinir !== undefined && (
        <p className="mt-2 flex items-center gap-2 text-sm text-soluk"><span aria-hidden="true" className="h-4 border-l-2 border-dashed border-cizgi-koyu" />Kesikli çizgi en yüksek fiyatın: {para(sinir)}</p>
      )}
    </div>
  );
}
