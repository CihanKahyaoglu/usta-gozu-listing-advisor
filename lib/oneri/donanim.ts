import { sade } from "../bicim";

/** Aynı seride alttan üste donanım adları. Listede yoksa donanım karşılaştırması yapılmaz. */
const SIRA: Record<string, string[]> = {
  "fiat egea": ["easy", "urban", "lounge"],
  "renault clio": ["joy", "touch", "icon"],
  "volkswagen golf": ["midline", "comfortline", "highline"],
  "toyota corolla": ["vision", "dream", "flame", "passion"],
  "honda civic": ["elegance", "executive"],
  "dacia duster": ["comfort", "prestige"],
  "hyundai i20": ["jump", "style", "elite"],
  "ford focus": ["trend", "titanium"],
};

export function donanimSirasi(marka: string | null, seri: string | null, model: string | null): number | null {
  if (!marka || !seri || !model) return null;
  const adlar = SIRA[sade(`${marka} ${seri}`)];
  if (!adlar) return null;
  const kelimeler = sade(model).split(/[\s-]+/);
  const i = adlar.findIndex((d) => kelimeler.includes(d));
  return i === -1 ? null : i;
}
