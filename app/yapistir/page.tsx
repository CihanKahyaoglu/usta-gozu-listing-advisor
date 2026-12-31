import type { Metadata } from "next";
import { Yapistir } from "@/components/Yapistir";

export const metadata: Metadata = { title: "İlan yapıştır" };

export default function Sayfa() {
  return <Yapistir />;
}
