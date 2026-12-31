import "server-only";
import { z } from "zod";
import arabalar from "@/veri/araba.json";
import evler from "@/veri/ev.json";
import { IlanSema } from "../sema";
import { BellekKaynak } from "./bellek";

const ilanlar = z.array(IlanSema).parse([...arabalar, ...evler]);

export class DemoKaynak extends BellekKaynak {
  constructor() {
    super("Demo veri", ilanlar);
  }
}
