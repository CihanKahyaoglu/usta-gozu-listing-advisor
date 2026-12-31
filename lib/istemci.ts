import type { Ilan, Kriterler, UstaYanit } from "./sema";
import type { Gevsetme } from "./kriter";
import type { BenzerSonuc, KodOzeti, UstSonuc } from "./oneri";
import { urlyeYaz } from "./kriter";

export interface AramaYaniti { ilanlar: Ilan[]; guncelleme: number; bilgisiEksik: number; gevsetmeler: Gevsetme[] }
export interface DetayYaniti { ilan: Ilan; benzer: BenzerSonuc | null; ust: UstSonuc | null; ekButce: number }
export type UstaSonucu =
  | { kaynak: "usta"; yorum: UstaYanit }
  | { kaynak: "kod"; neden: "anahtar-yok" | "sinir" | "hata"; ozet: KodOzeti };

export async function gonder<T>(yol: string, govde: unknown, signal?: AbortSignal): Promise<T> {
  let y: Response;
  try {
    y = await fetch(yol, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(govde), signal });
  } catch (e) {
    if (signal?.aborted) throw e;
    throw new Error("Sunucuya ulaşılamadı. Bağlantını kontrol edip yeniden dene.");
  }
  const v = await y.json().catch(() => null);
  // Sınır aşımında da kod özeti gövdede gelir.
  if (v && (y.ok || (v as { kaynak?: string }).kaynak === "kod")) return v as T;
  throw new Error((v as { hata?: string } | null)?.hata ?? "Beklenmeyen bir sorun oldu. Yeniden dene.");
}

export const ilanYolu = (id: string, k: Kriterler, yapistir: boolean) => {
  const s = urlyeYaz(k, { kaynak: yapistir ? "yapistir" : undefined });
  return `/ilan/${encodeURIComponent(id)}${s ? `?${s}` : ""}`;
};
