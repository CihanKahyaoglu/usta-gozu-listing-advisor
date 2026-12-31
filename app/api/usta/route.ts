import { z } from "zod";
import { IlanSema, KriterSema } from "@/lib/sema";
import { kodOzeti } from "@/lib/oneri";
import { tamamla } from "@/lib/ai/saglayici";
import { ustaOnbellekte, ustayaSor } from "@/lib/ai/usta";
import { anahtarBul } from "@/lib/sunucu/anahtar";
import { hataYaz } from "@/lib/sunucu/gunluk";
import { govdeOku, hata, izinVar, koru } from "@/lib/sunucu/istek";

export const maxDuration = 300;

const Govde = z.object({
  secilen: IlanSema,
  benzer: IlanSema.nullable(),
  ustSecenek: IlanSema.nullable(),
  kriterler: KriterSema,
  ekButce: z.number().nonnegative().finite(),
  // `farklar` gelebilir ama kullanılmaz: sayılar istemciye güvenmeden sunucuda yeniden hesaplanır.
});

export const POST = (req: Request) =>
  koru(async () => {
    const g = await govdeOku(req, Govde);
    if ([g.benzer, g.ustSecenek].some((i) => i && i.tur !== g.secilen.tur)) return hata("Farklı türde ilanlar karşılaştırılamaz.", 400);

    const kod = (neden: "anahtar-yok" | "sinir" | "hata", durum = 200) =>
      Response.json({ kaynak: "kod", neden, ozet: kodOzeti(g.secilen, g.benzer, g.ustSecenek, g.kriterler) }, { status: durum });

    const { anahtar } = await anahtarBul();
    if (!anahtar) return kod("anahtar-yok");
    const hazir = ustaOnbellekte(g);
    if (hazir) return Response.json({ kaynak: "usta", yorum: hazir });
    if (!izinVar(req)) return kod("sinir", 429);
    try {
      return Response.json({ kaynak: "usta", yorum: await ustayaSor(g, (i) => tamamla({ ...i, anahtar })) });
    } catch (e) {
      hataYaz("Usta yanıt veremedi:", e);
      return kod("hata");
    }
  });
