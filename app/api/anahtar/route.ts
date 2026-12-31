import { cookies } from "next/headers";
import { z } from "zod";
import { anahtarDene } from "@/lib/ai/saglayici";
import { ANAHTAR_BICIMI, ANAHTAR_CEREZI, ANAHTARSIZ_CEREZI, anahtarBul } from "@/lib/sunucu/anahtar";
import { govdeOku, hata, izinVar, koru } from "@/lib/sunucu/istek";

const Govde = z.union([
  z.object({ anahtar: z.string().trim().max(1000) }),
  z.object({ anahtarsiz: z.literal(true) }),
  z.object({ sil: z.literal(true) }),
]);
const YARIM_YIL = 60 * 60 * 24 * 180;

const cerezAyari = (req: Request) => ({
  httpOnly: true, sameSite: "strict" as const, path: "/",
  secure: (req.headers.get("x-forwarded-proto") ?? new URL(req.url).protocol).startsWith("https"),
});

export const POST = (req: Request) =>
  koru(async () => {
    const g = await govdeOku(req, Govde);
    const kutu = await cookies();
    const ayar = cerezAyari(req);

    if ("anahtarsiz" in g) {
      kutu.set(ANAHTARSIZ_CEREZI, "1", ayar);
    } else if ("sil" in g) {
      kutu.delete(ANAHTAR_CEREZI);
    } else {
      if (!ANAHTAR_BICIMI.test(g.anahtar)) return hata("Bu bir API anahtarına benzemiyor. Boşluksuz, tam haliyle yapıştır.", 400);
      if (!izinVar(req)) return hata("Kısa sürede çok deneme yapıldı. Bir dakika sonra yeniden dene.", 429);
      const sonuc = await anahtarDene(g.anahtar);
      if (sonuc === "red") return hata("Sağlayıcı bu anahtarı kabul etmedi. Doğru kopyaladığını kontrol et.", 400);
      if (sonuc === "ulasilamadi") return hata("Anahtar şu an denetlenemedi. Biraz sonra yeniden dene.", 502);
      kutu.set(ANAHTAR_CEREZI, g.anahtar, { ...ayar, maxAge: YARIM_YIL });
      return Response.json({ durum: "kullanici" });
    }
    // Aynı istekte yazılan çerez sonraki okumada görünür.
    return Response.json({ durum: (await anahtarBul()).durum });
  });
