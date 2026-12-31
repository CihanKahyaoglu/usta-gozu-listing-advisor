import type { Metadata } from "next";
import { Suspense } from "react";
import { Detay } from "@/components/Detay";

export const metadata: Metadata = { title: "İlan" };

export default async function Sayfa({ params }: { params: Promise<{ id: string }> }) {
  const id = decodeURIComponent((await params).id);
  return <Suspense><Detay key={id} id={id} /></Suspense>;
}
