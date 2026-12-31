import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ARABA_ALANLARI, EV_ALANLARI, type Alan } from "../alanlar";
import { aiYanitiniTemizle, kisiselTemizle, type Ayiklama } from "./ayikla-kod";
import { jsonOku, tamamla } from "./saglayici";

const TIP: Record<Alan["tip"], string> = {
  sayi: "sayı", para: "sayı", yil: "sayı", metin: "metin", evet: "true/false", parca: "metin dizisi", tarih: "YYYY-AA-GG", url: "metin",
};
const tarif = (l: Alan[]) =>
  l.map((a) => `- ${a.ad}: ${TIP[a.tip]} (${a.etiket}${a.secenekler && a.ad !== "il" ? `; ${a.kapali ? "yalnızca" : "uyuyorsa"} şunlardan: ${a.secenekler.join(", ")}` : ""})`).join("\n");

export async function yapayZekaylaAyikla(metin: string, anahtar: string): Promise<Ayiklama> {
  const temiz = kisiselTemizle(metin);
  const kural = await readFile(path.join(process.cwd(), "prompts", "ayikla.md"), "utf8");
  const sistem = `${kural}\n## Ortak alanlar\n- tur\n- baslik: metin\n- aciklama: metin\n\n## Araba alanları\n${tarif(ARABA_ALANLARI)}\n\n## Ev alanları\n${tarif(EV_ALANLARI)}\n`;
  const yanit = await tamamla({ anahtar, sistem, kullanici: JSON.stringify({ ilanMetni: temiz }) });
  const s = aiYanitiniTemizle(jsonOku(yanit), metin);
  if (!s.taslak.tur) throw new Error("İlan türü anlaşılamadı");
  return s;
}
