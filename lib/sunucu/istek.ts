import "server-only";
import type { z } from "zod";
import { KaynakHatasi } from "../kaynak/tip";
import { hataYaz } from "./gunluk";

export const hata = (mesaj: string, durum: number) => Response.json({ hata: mesaj }, { status: durum });

const EN_COK_BAYT = 2_000_000;
/** Content-Length yanlış ya da eksik olsa da sınırı aşan gövdeyi belleğe almadan keser. */
async function sinirliOku(req: Request): Promise<string> {
  const buyuk = () => new KaynakHatasi("Gönderilen veri çok büyük.", 413);
  if (Number(req.headers.get("content-length") ?? 0) > EN_COK_BAYT) throw buyuk();
  if (!req.body) return "";
  const okuyucu = req.body.getReader(), cozucu = new TextDecoder();
  let metin = "", bayt = 0;
  for (;;) {
    const { done, value } = await okuyucu.read();
    if (done) return metin + cozucu.decode();
    bayt += value.byteLength;
    if (bayt > EN_COK_BAYT) { await okuyucu.cancel(); throw buyuk(); }
    metin += cozucu.decode(value, { stream: true });
  }
}

export async function govdeOku<S extends z.ZodType>(req: Request, sema: S): Promise<z.output<S>> {
  // Düz form ve text/plain ön denetim (CORS) olmadan başka sitelerden gönderilebilir; yalnız JSON kabul edilir.
  if (!/^application\/json\b/i.test(req.headers.get("content-type") ?? "")) throw new KaynakHatasi("İstek geçerli değil.", 415);
  const ham = await sinirliOku(req);
  let veri: unknown;
  try { veri = JSON.parse(ham); } catch { throw new KaynakHatasi("İstek okunamadı.", 400); }
  const s = sema.safeParse(veri);
  if (!s.success) throw new KaynakHatasi("İstekteki bilgiler geçerli değil.", 400);
  return s.data;
}

export async function koru(is: () => Promise<Response>): Promise<Response> {
  try {
    return await is();
  } catch (e) {
    if (e instanceof KaynakHatasi) return hata(e.message, e.durum);
    hataYaz("Beklenmeyen hata:", e);
    return hata("Beklenmeyen bir sorun oldu. Yeniden dene.", 500);
  }
}

const PENCERE = 60_000;
const kok = globalThis as unknown as { __ustaSinir?: Map<string, number[]> };
kok.__ustaSinir ??= new Map();
const sayac = kok.__ustaSinir;

/**
 * IP başına dakikada `USTA_DAKIKA_SINIRI`, bütün ziyaretçiler için `USTA_TOPLAM_SINIR` yapay zekâ çağrısı.
 * X-Forwarded-For istemci tarafından uydurulabildiği için toplam sınır, faturayı IP'den bağımsız korur.
 */
export function izinVar(req: Request): boolean {
  const sinir = Number(process.env.USTA_DAKIKA_SINIRI) || 10;
  const toplamSinir = Number(process.env.USTA_TOPLAM_SINIR) || 60;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "yerel";
  const simdi = Date.now();
  if (sayac.size > 500) for (const [a, l] of sayac) if (simdi - l[l.length - 1] > PENCERE) sayac.delete(a);
  const son = (sayac.get(ip) ?? []).filter((t) => simdi - t < PENCERE);
  if (son.length >= sinir) return false;
  let toplam = 0;
  for (const l of sayac.values()) toplam += l.filter((t) => simdi - t < PENCERE).length;
  if (toplam >= toplamSinir) return false;
  sayac.set(ip, [...son, simdi]);
  return true;
}
