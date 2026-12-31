import "server-only";
import { IlanSema, type Ilan, type Kriterler } from "../sema";
import { urlyeYaz, uyuyorMu } from "../kriter";
import { KaynakHatasi, type IlanKaynagi } from "./tip";

type Ham = Record<string, unknown>;

/**
 * Sağlayıcının yanıtını `Ilan` tipine çeviren tek yer. Sağlayıcının alan adları farklıysa yalnız burayı değiştir.
 * Şu an alan adlarının bizimkiyle aynı geldiğini varsayar. Gelmeyen alan null olur; şemaya uymayan ilan atlanır.
 * Satıcı adı ve telefonu şemada olmadığı için gelse bile düşer.
 */
export function donustur(ham: Ham): Ilan | null {
  const s = IlanSema.safeParse({ ...ham, id: ham.id === undefined ? undefined : String(ham.id) });
  return s.success ? s.data : null;
}

/** Beklenen uçlar: GET {adres}/ilanlar?kriterler -> { ilanlar: [...] } ve GET {adres}/ilanlar/{id} -> {...} */
export class ApiKaynak implements IlanKaynagi {
  ad = "API";
  constructor(private readonly adres?: string, private readonly anahtar?: string) {}

  private async iste(yol: string): Promise<unknown> {
    if (!this.adres || !this.anahtar)
      throw new KaynakHatasi("API veri kaynağı seçili ama ayarı eksik. .env dosyasında ILAN_API_ADRESI ve ILAN_API_ANAHTARI alanlarını doldur ya da VERI_KAYNAGI=demo yap.", 503);
    let y: Response;
    try {
      y = await fetch(this.adres.replace(/\/+$/, "") + yol, {
        headers: { Authorization: `Bearer ${this.anahtar}`, Accept: "application/json" },
        cache: "no-store", signal: AbortSignal.timeout(15_000),
      });
    } catch {
      throw new KaynakHatasi("İlan sağlayıcısına ulaşılamadı. Biraz sonra yeniden dene.");
    }
    if (y.status === 404) return null;
    if (y.status === 401 || y.status === 403) throw new KaynakHatasi("İlan sağlayıcısı anahtarı kabul etmedi. ILAN_API_ANAHTARI değerini kontrol et.");
    if (!y.ok) throw new KaynakHatasi(`İlan sağlayıcısı hata verdi (${y.status}). Biraz sonra yeniden dene.`);
    try {
      return await y.json();
    } catch {
      throw new KaynakHatasi("İlan sağlayıcısının yanıtı okunamadı.");
    }
  }

  async ara(k: Kriterler) {
    const y = (await this.iste(`/ilanlar?${urlyeYaz(k)}`)) as { ilanlar?: unknown } | null;
    if (!Array.isArray(y?.ilanlar)) throw new KaynakHatasi("İlan sağlayıcısının yanıtı beklenen biçimde değil.");
    // Sağlayıcı bir kriteri desteklemiyorsa bile sonuç kriterlere uysun.
    return y.ilanlar.map((h) => donustur(h as Ham)).filter((i): i is Ilan => i !== null && uyuyorMu(i, k));
  }
  async detay(id: string) {
    // encodeURIComponent noktayı kodlamaz; ".." sağlayıcının üst yoluna çıkardı.
    if (/^\.+$/.test(id)) return null;
    const y = await this.iste(`/ilanlar/${encodeURIComponent(id)}`);
    return y && typeof y === "object" ? donustur(y as Ham) : null;
  }
}
