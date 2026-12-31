import { z } from "zod";
import { KriterSema } from "@/lib/sema";
import { eksikKriterler, gevsetmeler, uyuyorMu, uyum } from "@/lib/kriter";
import { aramaAc, YapistirAlanlari } from "@/lib/sunucu/arama";
import { govdeOku, hata, koru } from "@/lib/sunucu/istek";

const Govde = z.object({ kriterler: KriterSema, yenile: z.boolean().default(false), ...YapistirAlanlari });

export const POST = (req: Request) =>
  koru(async () => {
    const g = await govdeOku(req, Govde);
    const k = g.kriterler;
    if (eksikKriterler(k).length) return hata("Zorunlu kriterler eksik.", 400);
    const arama = aramaAc(g.yapistirModu, g.yapistirilan);
    const havuz = await arama.havuz(k, g.yenile);
    const ilanlar = havuz.deger.filter((i) => uyuyorMu(i, k));
    return Response.json({
      ilanlar,
      guncelleme: havuz.zaman,
      bilgisiEksik: k.eksikDahil ? 0 : havuz.deger.filter((i) => uyum(i, k) === "bilinmiyor").length,
      // Boş sonuçta aynı türün geniş listesi tek sorguyla alınır, sayımlar kodda yapılır.
      gevsetmeler: ilanlar.length ? [] : gevsetmeler((await arama.havuz({ tur: k.tur })).deger, k),
    });
  });
