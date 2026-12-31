import "server-only";
import { z } from "zod";
import { IlanSema, type Ilan, type Kriterler } from "../sema";
import { urlyeYaz } from "../kriter";
import { kaynakSec } from "../kaynak/sec";
import { oku, sil, tekSefer, yaz } from "./onbellek";

export const YapistirAlanlari = {
  yapistirModu: z.boolean().default(false),
  yapistirilan: z.array(IlanSema).max(200).default([]),
};

export interface Arama {
  /** Kriterlere uyanlar ve yalnızca bilgisi eksik olduğu için uyduğu söylenemeyenler birlikte. */
  havuz(k: Kriterler, yenile?: boolean): Promise<{ deger: Ilan[]; zaman: number }>;
  detay(id: string): Promise<Ilan | null>;
}

export function aramaAc(yapistirModu: boolean, yapistirilan: Ilan[]): Arama {
  const { kaynak, ad } = kaynakSec(yapistirModu, yapistirilan);
  if (ad === "yapistir")
    return {
      havuz: async (k) => ({ deger: await kaynak.ara({ ...k, eksikDahil: true }), zaman: Date.now() }),
      detay: (id) => kaynak.detay(id),
    };

  const onEk = `ilan:${ad}:`;
  const getir = <T,>(anahtar: string, is: () => Promise<T>, yenile = false) => {
    const v = yenile ? null : oku<T>(anahtar);
    if (v) return Promise.resolve(v);
    return tekSefer(anahtar, async () => {
      const deger = await is();
      // Yenilemede detay ve öneri havuzları da eski kalmasın.
      if (yenile) sil(onEk);
      return yaz(anahtar, deger);
    });
  };
  return {
    havuz: (k, yenile) => {
      const genis = { ...k, eksikDahil: true as const };
      return getir(`${onEk}ara:${urlyeYaz(genis)}`, () => kaynak.ara(genis), yenile);
    },
    detay: async (id) => (await getir(`${onEk}detay:${id}`, () => kaynak.detay(id))).deger,
  };
}
