const YOLLAR = {
  araba: "M3 13l2-5.5A2 2 0 0 1 6.9 6h10.2A2 2 0 0 1 19 7.5L21 13v5h-3v-2H6v2H3zM5.5 13h13M7 10.5h.01",
  ev: "M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-6h4v6",
  kalp: "M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.500 10C19.500 15.400 12 20 12 20z",
  yenile: "M19 8a8 8 0 1 0 1 5M19 3v5h-5",
  tema: "M12 4a8 8 0 1 0 8 8 6 6 0 0 1-8-8z",
  usta: "M5 11a7 7 0 0 1 14 0M3 11h18M10 4.300V8M14 4.300V8M6.500 11v3a5.500 5.500 0 0 0 11 0v-3M9.500 16.500c1.500 1 3.500 1 5 0",
} as const;

export function Ikon({ ad, dolu, className = "size-5" }: { ad: keyof typeof YOLLAR; dolu?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={dolu ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={YOLLAR[ad]} />
    </svg>
  );
}
