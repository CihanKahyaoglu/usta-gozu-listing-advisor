import { z } from "zod";
import { yapayZekaylaAyikla } from "@/lib/ai/ayikla";
import { kodlaAyikla } from "@/lib/ai/ayikla-kod";
import { anahtarBul } from "@/lib/sunucu/anahtar";
import { hataYaz } from "@/lib/sunucu/gunluk";
import { govdeOku, izinVar, koru } from "@/lib/sunucu/istek";

export const maxDuration = 120;
const Govde = z.object({ metin: z.string().trim().min(20).max(30_000) });

export const POST = (req: Request) =>
  koru(async () => {
    const { metin } = await govdeOku(req, Govde);
    const kod = (neden: "anahtar-yok" | "sinir" | "hata") => Response.json({ ...kodlaAyikla(metin), yontem: "kod", neden });
    const { anahtar } = await anahtarBul();
    if (!anahtar) return kod("anahtar-yok");
    if (!izinVar(req)) return kod("sinir");
    try {
      return Response.json({ ...(await yapayZekaylaAyikla(metin, anahtar)), yontem: "yapay-zeka" });
    } catch (e) {
      hataYaz("İlan metni yapay zekâ ile ayrılamadı:", e);
      return kod("hata");
    }
  });
