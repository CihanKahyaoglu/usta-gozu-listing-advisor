"use client";
import { useId } from "react";
import { sayiYaz } from "@/lib/bicim";

export function Etiketli({ etiket, zorunlu, children }: { etiket: string; zorunlu?: boolean; children: (id: string) => React.ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {etiket}{zorunlu && <span className="font-normal text-soluk"> (zorunlu)</span>}
      </label>
      {children(id)}
    </div>
  );
}

interface SayiOzellik {
  id?: string; deger?: number | null; degistir: (n: number | undefined) => void;
  /** Yıl gibi binlik ayırıcı istemeyen sayılar */
  duz?: boolean; yer?: string; etiket?: string; gecersiz?: boolean;
}
export function SayiGirdi({ id, deger, degistir, duz, yer, etiket, gecersiz }: SayiOzellik) {
  return (
    <input id={id} className="girdi rakam" inputMode="numeric" autoComplete="off" placeholder={yer} aria-label={etiket} aria-invalid={gecersiz || undefined}
      value={deger === undefined || deger === null ? "" : duz ? String(deger) : sayiYaz(deger)}
      onChange={(e) => {
        const r = e.target.value.replace(/\D/g, "").slice(0, 12);
        degistir(r === "" ? undefined : Number(r));
      }} />
  );
}

export function Aralik({ etiket, az, cok, degistir, duz }: {
  etiket: string; az?: number; cok?: number; duz?: boolean; degistir: (az: number | undefined, cok: number | undefined) => void;
}) {
  const ters = az !== undefined && cok !== undefined && az > cok;
  const hataId = useId();
  return (
    <fieldset aria-describedby={ters ? hataId : undefined}>
      <legend className="mb-1 text-sm font-medium">{etiket}</legend>
      <div className="grid grid-cols-2 gap-2">
        <SayiGirdi etiket={`${etiket}, en az`} yer="En az" deger={az} duz={duz} gecersiz={ters} degistir={(n) => degistir(n, cok)} />
        <SayiGirdi etiket={`${etiket}, en çok`} yer="En çok" deger={cok} duz={duz} gecersiz={ters} degistir={(n) => degistir(az, n)} />
      </div>
      {ters && <p id={hataId} className="mt-1 text-sm text-hata">En az değeri, en çok değerinden büyük olamaz.</p>}
    </fieldset>
  );
}

export function Secim({ id, deger, degistir, secenekler, bos = "Farketmez" }: {
  id?: string; deger?: string; degistir: (s: string | undefined) => void; secenekler: (string | [string, string])[]; bos?: string;
}) {
  return (
    <select id={id} className="girdi" value={deger ?? ""} onChange={(e) => degistir(e.target.value || undefined)}>
      <option value="">{bos}</option>
      {secenekler.map((s) => { const [d, a] = Array.isArray(s) ? s : [s, s]; return <option key={d} value={d}>{a}</option>; })}
    </select>
  );
}

/** Listeden seçilebilen ama serbest yazıma da açık metin. */
export function Onerili({ id, deger, degistir, secenekler, yer = "Farketmez" }: {
  id: string; deger?: string; degistir: (s: string | undefined) => void; secenekler: string[]; yer?: string;
}) {
  return (
    <>
      <input id={id} className="girdi" list={`${id}-l`} autoComplete="off" maxLength={100} placeholder={yer} value={deger ?? ""} onChange={(e) => degistir(e.target.value || undefined)} />
      <datalist id={`${id}-l`}>{secenekler.map((s) => <option key={s} value={s} />)}</datalist>
    </>
  );
}

export function Isaret({ etiket, deger, degistir }: { etiket: string; deger?: boolean; degistir: (d: true | undefined) => void }) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-2.5">
      <input type="checkbox" className="size-5 accent-vurgu" checked={deger ?? false} onChange={(e) => degistir(e.target.checked || undefined)} />
      <span>{etiket}</span>
    </label>
  );
}

export function Hata({ mesaj, tekrar }: { mesaj: string; tekrar?: () => void }) {
  return (
    <div role="alert" className="rounded-lg border border-hata bg-hata-zemin p-4">
      <p className="font-medium">{mesaj}</p>
      {tekrar && <button type="button" onClick={tekrar} className="dugme mt-3">Yeniden dene</button>}
    </div>
  );
}
