import type { Ilan, Kriterler } from "../sema";

export interface IlanKaynagi {
  ad: string;
  ara(kriterler: Kriterler): Promise<Ilan[]>;
  detay(id: string): Promise<Ilan | null>;
}

/** Kullanıcıya olduğu gibi gösterilebilecek kaynak hatası. */
export class KaynakHatasi extends Error {
  constructor(mesaj: string, readonly durum = 502) {
    super(mesaj);
    this.name = "KaynakHatasi";
  }
}
