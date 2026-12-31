import type { Metadata } from "next";
import { Favoriler } from "@/components/Favoriler";

export const metadata: Metadata = { title: "Favoriler" };

export default function Sayfa() {
  return <Favoriler />;
}
