import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import { AnahtarKapisi } from "@/components/AnahtarKapisi";
import { AltBilgi, Kabuk } from "@/components/Kabuk";
import { MagazaSaglayici, type Kaynak } from "@/components/Magaza";
import { kaynakAdi } from "@/lib/kaynak/sec";
import { anahtarBul, anahtarsizSecilmis } from "@/lib/sunucu/anahtar";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Usta Gözü", template: "%s · Usta Gözü" },
  description: "Araba ve ev ilanlarını alıcının gözüyle karşılaştırır.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

const TEMA = `try{var t=localStorage.getItem("usta:tema")}catch(e){}document.documentElement.dataset.tema=t||(matchMedia("(prefers-color-scheme: dark)").matches?"koyu":"acik")`;

export default async function Yerlesim({ children }: { children: React.ReactNode }) {
  // VERI_KAYNAGI derlemede değil, çalışma anında okunsun.
  await connection();
  let kaynak: Kaynak = "demo", ayarHatasi: string | null = null;
  try { kaynak = kaynakAdi(); } catch (e) { ayarHatasi = (e as Error).message; }
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const { durum } = await anahtarBul();
  const anahtarSor = durum === "yok" && !(await anahtarsizSecilmis());
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: sabit metin; tema ilk çizimden önce uygulanmalı */}
        <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: TEMA }} />
      </head>
      {/* Tarayıcı eklentileri body'ye öznitelik ekleyebiliyor. Yalnız html ve body'de; bileşenlerde gerçek hatayı gizler. */}
      <body suppressHydrationWarning className="flex min-h-dvh flex-col">
        <a href="#icerik" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-yuzey focus:p-3">İçeriğe geç</a>
        <MagazaSaglayici kaynak={kaynak}>
          <AnahtarKapisi ilkDurum={durum} sor={anahtarSor}>
          <Suspense><Kabuk /></Suspense>
          {ayarHatasi && <p role="alert" className="bg-hata-zemin p-3 text-center">{ayarHatasi}</p>}
          <main id="icerik" className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:py-8">{children}</main>
          <AltBilgi />
          </AnahtarKapisi>
        </MagazaSaglayici>
      </body>
    </html>
  );
}
