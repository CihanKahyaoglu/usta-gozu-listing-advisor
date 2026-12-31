import "server-only";
import type { Ilan } from "../sema";
import { ApiKaynak } from "./api";
import { DemoKaynak } from "./demo";
import { KaynakHatasi, type IlanKaynagi } from "./tip";
import { YapistirKaynak } from "./yapistir";

export type KaynakAdi = "demo" | "yapistir" | "api";

export function kaynakAdi(): KaynakAdi {
  const v = process.env.VERI_KAYNAGI?.trim() || "demo";
  if (v === "demo" || v === "yapistir" || v === "api") return v;
  throw new KaynakHatasi(`VERI_KAYNAGI değeri geçersiz: "${v}". demo, yapistir veya api olmalı.`, 503);
}

/** Demo açıkken de kullanıcı yapıştırdığı ilanlar içinde arayabilir; iki liste hiç birleşmez. */
export function kaynakSec(yapistirModu: boolean, yapistirilan: Ilan[]): { kaynak: IlanKaynagi; ad: KaynakAdi } {
  const ad = yapistirModu ? "yapistir" : kaynakAdi();
  const kaynak = ad === "yapistir" ? new YapistirKaynak(yapistirilan)
    : ad === "api" ? new ApiKaynak(process.env.ILAN_API_ADRESI, process.env.ILAN_API_ANAHTARI)
    : new DemoKaynak();
  return { kaynak, ad };
}
