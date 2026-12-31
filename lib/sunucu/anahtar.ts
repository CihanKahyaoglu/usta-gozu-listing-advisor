import "server-only";
import { cookies } from "next/headers";

/** Kullanıcının girdiği anahtar. httpOnly olduğu için sayfadaki kod okuyamaz. */
export const ANAHTAR_CEREZI = "usta_anahtar";
/** "API anahtarsız devam et" seçimi; tarayıcı kapanınca unutulur. */
export const ANAHTARSIZ_CEREZI = "usta_anahtarsiz";

export const ANAHTAR_BICIMI = /^[\x21-\x7e]{8,300}$/;

/** kullanici: tarayıcıda kayıtlı, sunucu: .env dosyasından */
export type AnahtarDurumu = "kullanici" | "sunucu" | "yok";

const sunucuAnahtari = () => process.env.AI_ANAHTAR?.trim() || undefined;

/** Kullanıcının kendi anahtarı .env dosyasındakinden önce gelir. */
export async function anahtarBul(): Promise<{ anahtar?: string; durum: AnahtarDurumu }> {
  const c = (await cookies()).get(ANAHTAR_CEREZI)?.value;
  if (c && ANAHTAR_BICIMI.test(c)) return { anahtar: c, durum: "kullanici" };
  const s = sunucuAnahtari();
  return s ? { anahtar: s, durum: "sunucu" } : { durum: "yok" };
}

export const anahtarsizSecilmis = async () => (await cookies()).has(ANAHTARSIZ_CEREZI);
