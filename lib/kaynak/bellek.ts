import type { Ilan, Kriterler } from "../sema";
import { uyuyorMu } from "../kriter";
import type { IlanKaynagi } from "./tip";

/** Elde hazır duran bir ilan listesi üzerinde arama yapar. */
export class BellekKaynak implements IlanKaynagi {
  constructor(readonly ad: string, private readonly ilanlar: Ilan[]) {}
  async ara(k: Kriterler) {
    return this.ilanlar.filter((i) => uyuyorMu(i, k));
  }
  async detay(id: string) {
    return this.ilanlar.find((i) => i.id === id) ?? null;
  }
}
