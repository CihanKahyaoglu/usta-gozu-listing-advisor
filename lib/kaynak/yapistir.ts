import type { Ilan } from "../sema";
import { BellekKaynak } from "./bellek";

/** Kullanıcının tarayıcısında duran, istekle birlikte gelen ilanlar. Sunucuda saklanmaz. */
export class YapistirKaynak extends BellekKaynak {
  constructor(istektenGelen: Ilan[]) {
    super("Yapıştırdığın ilanlar", istektenGelen);
  }
}
