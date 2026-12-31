import { z } from "zod";
import { KriterSema } from "@/lib/sema";
import { enBenzer, ustSecenek, varsayilanEkButce } from "@/lib/oneri";
import { aramaAc, YapistirAlanlari } from "@/lib/sunucu/arama";
import { govdeOku, hata, koru } from "@/lib/sunucu/istek";

const Govde = z.object({
  id: z.string().min(1).max(100),
  kriterler: KriterSema,
  ekButce: z.number().nonnegative().finite().nullable().default(null),
  ...YapistirAlanlari,
});

export const POST = (req: Request) =>
  koru(async () => {
    const g = await govdeOku(req, Govde);
    const arama = aramaAc(g.yapistirModu, g.yapistirilan);
    const ilan = await arama.detay(g.id);
    if (!ilan) return hata("Bu ilan artık yok ya da kaldırılmış.", 404);

    const k = { ...g.kriterler, tur: ilan.tur };
    // Kriter boş gelse de satılık ile kiralık aynı havuza girmesin.
    if (ilan.tur === "ev" && ilan.islem) k.islem = ilan.islem;
    const ekButce = g.ekButce ?? varsayilanEkButce(ilan);
    // Üst seçenek kullanıcının üst fiyatını aşabilir; havuz ona göre genişler.
    const genis = k.fiyatMax === undefined ? k : { ...k, fiyatMax: Math.max(k.fiyatMax, (ilan.fiyat ?? 0) + ekButce) };
    const adaylar = (await arama.havuz(genis)).deger;
    const benzer = enBenzer(ilan, adaylar, k);
    const ust = ustSecenek(ilan, adaylar, k, ekButce, benzer?.ilan.id ?? null);
    return Response.json({ ilan, benzer, ust, ekButce });
  });
