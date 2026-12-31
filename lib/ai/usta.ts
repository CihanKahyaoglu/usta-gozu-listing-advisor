import "server-only";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { UstaYanitSema, type Ilan, type Kriterler, type UstaYanit } from "../sema";
import { farkHesapla, ustFarklari } from "../oneri";
import { hataYaz } from "../sunucu/gunluk";
import { oku, tekSefer, yaz } from "../sunucu/onbellek";
import { type Istek, jsonOku } from "./saglayici";

export interface UstaGirdi {
  secilen: Ilan;
  benzer: Ilan | null;
  ustSecenek: Ilan | null;
  kriterler: Kriterler;
  ekButce: number;
}

/** Yorum için gereksiz alanlar gönderilmez. */
function sadelestir(i: Ilan) {
  const { gorseller: _g, kaynakUrl: _k, aciklama, ...kalan } = i;
  return { ...kalan, aciklama: aciklama?.slice(0, 4000) ?? null };
}

export function yanitDogrula(metin: string, g: Pick<UstaGirdi, "secilen" | "benzer" | "ustSecenek">): UstaYanit {
  const y = UstaYanitSema.parse(jsonOku(metin));
  const esles = (ad: string, yorum: { ilanId: string } | null, ilan: Ilan | null) => {
    if ((yorum?.ilanId ?? null) !== (ilan?.id ?? null)) throw new Error(`${ad}: ilan kimliği gönderilenle eşleşmiyor`);
  };
  esles("secilenYorum", y.secilenYorum, g.secilen);
  esles("benzerYorum", y.benzerYorum, g.benzer);
  esles("ustSecenekYorum", y.ustSecenekYorum, g.ustSecenek);
  return y;
}

export const ustaAnahtari = (g: UstaGirdi) =>
  "usta:" + createHash("sha256")
    .update(JSON.stringify([g.secilen, g.benzer, g.ustSecenek, g.kriterler.fiyatMax ?? null]))
    .digest("hex");

export const ustaOnbellekte = (g: UstaGirdi) => oku<UstaYanit>(ustaAnahtari(g))?.deger ?? null;

/** Geçersiz yanıtta bir kez daha dener; ikincisi de olmazsa hata fırlatır. */
export function ustayaSor(g: UstaGirdi, sor: (istek: Omit<Istek, "anahtar">) => Promise<string>): Promise<UstaYanit> {
  const anahtar = ustaAnahtari(g);
  return tekSefer(anahtar, async () => {
    const sistem = await readFile(path.join(process.cwd(), "prompts", "usta.md"), "utf8");
    // İlan metinleri yalnızca JSON değeri olarak gider; talimat bölümüne hiç karışmaz.
    const kullanici = JSON.stringify({
      tur: g.secilen.tur, kriterler: g.kriterler, ekButce: g.ekButce,
      secilen: sadelestir(g.secilen),
      benzer: g.benzer && sadelestir(g.benzer),
      ustSecenek: g.ustSecenek && sadelestir(g.ustSecenek),
      farklar: {
        benzer: g.benzer && farkHesapla(g.secilen, g.benzer),
        ustSecenek: g.ustSecenek && ustFarklari(g.secilen, g.ustSecenek, g.kriterler),
      },
    });
    const dene = async () => yanitDogrula(await sor({ sistem, kullanici, sema: UstaYanitSema }), g);
    const y = await dene().catch((e: unknown) => {
      hataYaz("Usta yanıtı kullanılamadı, bir kez daha deneniyor:", e);
      return dene();
    });
    return yaz(anahtar, y).deger;
  });
}
