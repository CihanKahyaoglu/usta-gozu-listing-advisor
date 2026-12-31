import { useId } from "react";
import type { Araba } from "@/lib/sema";
import { PARCALAR } from "@/lib/secenekler";
import { BELIRTILMEMIS, sade } from "@/lib/bicim";

const YER: Record<string, [x: number, y: number, w: number, h: number]> = {
  "Ön Tampon": [62, 8, 116, 24], "Motor Kaputu": [62, 36, 116, 76], Tavan: [70, 150, 100, 92],
  "Bagaj Kapağı": [62, 280, 116, 56], "Arka Tampon": [62, 340, 116, 24],
  "Sol Ön Çamurluk": [14, 36, 42, 76], "Sol Ön Kapı": [14, 116, 42, 78], "Sol Arka Kapı": [14, 198, 42, 74], "Sol Arka Çamurluk": [14, 276, 42, 62],
  "Sağ Ön Çamurluk": [184, 36, 42, 76], "Sağ Ön Kapı": [184, 116, 42, 78], "Sağ Arka Kapı": [184, 198, 42, 74], "Sağ Arka Çamurluk": [184, 276, 42, 62],
};
type Hal = "orijinal" | "boyali" | "degisen" | "bilinmiyor";
const HARF: Record<Hal, string> = { orijinal: "", boyali: "B", degisen: "D", bilinmiyor: "?" };

export function KaportaCizimi({ araba }: { araba: Araba }) {
  const desen = useId();
  const { boyaliParcalar: b, degisenParcalar: d } = araba;
  const icinde = (l: string[] | null, p: string) => l?.some((x) => sade(x) === sade(p)) ?? false;
  const hal = (p: string): Hal =>
    icinde(d, p) ? "degisen" : icinde(b, p) ? "boyali" : b === null || d === null ? "bilinmiyor" : "orijinal";
  const cizimDisi = [...(b ?? []).map((p) => [p, "boyalı"]), ...(d ?? []).map((p) => [p, "değişen"])].filter(([p]) => !PARCALAR.some((x) => sade(x) === sade(p)));
  const listele = (l: string[] | null) => (l === null ? BELIRTILMEMIS : l.length ? l.join(", ") : "Yok");

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
      <svg viewBox="0 0 240 384" className="w-52 shrink-0" role="img" aria-label={`Üstten görünüm. Boyalı: ${listele(b)}. Değişen: ${listele(d)}.`}>
        <defs>
          <pattern id={desen} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="8" height="8" className="fill-yuzey" /><rect width="3.500" height="8" className="fill-vurgu" opacity=".45" />
          </pattern>
        </defs>
        <path d="M66 116h108l-6 30H72zM72 246h96l6 30H66z" className="fill-cizgi" />
        {PARCALAR.map((p) => {
          const [x, y, w, h] = YER[p], a = hal(p);
          return (
            <g key={p}>
              <title>{`${p}: ${{ orijinal: "işlem yok", boyali: "boyalı", degisen: "değişen", bilinmiyor: "belirtilmemiş" }[a]}`}</title>
              <rect x={x} y={y} width={w} height={h} rx="6" strokeWidth="1.5" strokeDasharray={a === "bilinmiyor" ? "4 3" : undefined}
                className={`stroke-cizgi-koyu ${a === "degisen" ? "fill-vurgu" : a === "boyali" ? "" : "fill-yuzey"}`} fill={a === "boyali" ? `url(#${desen})` : undefined} />
              <text x={x + w / 2} y={y + h / 2 + 5.500} textAnchor="middle" fontSize="16" fontWeight="700" className={a === "degisen" ? "fill-vurgu-ust" : a === "bilinmiyor" ? "fill-soluk" : "fill-metin"}>{HARF[a]}</text>
            </g>
          );
        })}
        <text x="120" y="381" textAnchor="middle" fontSize="11" className="fill-soluk">Üst taraf aracın önü</text>
      </svg>
      <dl className="w-full space-y-3">
        <div><dt className="font-semibold">B · Boyalı{b && ` (${b.length})`}</dt><dd className={b ? "" : "text-soluk"}>{listele(b)}</dd></div>
        <div><dt className="font-semibold">D · Değişen{d && ` (${d.length})`}</dt><dd className={d ? "" : "text-soluk"}>{listele(d)}</dd></div>
        {cizimDisi.length > 0 && <div><dt className="font-semibold">Çizimde yeri olmayan</dt><dd>{cizimDisi.map(([p, t]) => `${p} (${t})`).join(", ")}</dd></div>}
        {(b === null || d === null) && <p className="text-sm text-soluk">"?" işareti o parça için ilanda bilgi olmadığını gösterir; sorunsuz anlamına gelmez.</p>}
      </dl>
    </div>
  );
}
