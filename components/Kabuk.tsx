"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useAnahtar } from "./AnahtarKapisi";
import { Ikon } from "./Ikon";
import { useMagaza } from "./Magaza";

const BAGLANTILAR = [["/", "Ara"], ["/yapistir", "İlan yapıştır"], ["/favoriler", "Favoriler"]] as const;

export function KaynakEtiketi() {
  const { kaynak } = useMagaza();
  const sp = useSearchParams(), yol = usePathname();
  const yapistir = kaynak === "yapistir" || sp.get("kaynak") === "yapistir" || yol === "/yapistir";
  const ad = yapistir ? "Yapıştırdığın ilanlar" : kaynak === "demo" ? "Demo veri" : "API verisi";
  return (
    <span className="rounded-sm bg-white/15 px-2 py-0.5 text-sm font-medium" title={ad === "Demo veri" ? "Gösterilen ilanlar uydurmadır, gerçek satışta değildir" : undefined}>
      {ad}
    </span>
  );
}

export function Kabuk() {
  const yol = usePathname();
  const { ac } = useAnahtar();
  const temaDegistir = () => {
    const kok = document.documentElement;
    const yeni = kok.dataset.tema === "koyu" ? "acik" : "koyu";
    kok.dataset.tema = yeni;
    try { localStorage.setItem("usta:tema", yeni); } catch { /* kaydedilemezse yalnız bu oturumda geçerli */ }
  };
  return (
    <header className="bg-tabela text-white [&_:focus-visible]:outline-ibre">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2.5">
        <Link href="/" className="flex items-center gap-2 text-xl font-extrabold [font-stretch:75%]">
          <span className="grid size-8 place-items-center rounded-full bg-ibre text-[#17202a]"><Ikon ad="usta" /></span>
          Usta Gözü
        </Link>
        <KaynakEtiketi />
        <button type="button" onClick={temaDegistir} className="ml-auto grid size-11 place-items-center rounded-md hover:bg-white/15 sm:order-last sm:ml-0" aria-label="Açık ve koyu tema arasında geçiş yap">
          <Ikon ad="tema" />
        </button>
        <nav aria-label="Ana menü" className="-mx-2 flex w-full sm:ml-auto sm:w-auto">
          {BAGLANTILAR.map(([href, ad]) => (
            <Link key={href} href={href} aria-current={yol === href ? "page" : undefined}
              className="border-b-3 border-transparent px-2 py-2 font-medium text-white/85 hover:text-white aria-[current=page]:border-ibre aria-[current=page]:text-white sm:px-3">
              {ad}
            </Link>
          ))}
          <button type="button" onClick={ac} className="ml-auto px-2 py-2 text-sm text-white/85 underline-offset-4 hover:text-white hover:underline">API anahtarı</button>
        </nav>
      </div>
    </header>
  );
}

export function AltBilgi() {
  const { kaynak } = useMagaza();
  return (
    <footer className="mt-10 border-t border-cizgi">
      <div className="mx-auto max-w-6xl space-y-1 px-4 py-5 text-sm text-soluk">
        {kaynak === "demo" && <p>Demo ilanlar uydurmadır; gerçek bir satışı, kişiyi veya adresi göstermez.</p>}
        <p>Karşılaştırmalar bilgi amaçlıdır, ekspertiz veya resmî değerleme yerine geçmez.</p>
      </div>
    </footer>
  );
}
