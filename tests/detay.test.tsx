// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Detay } from "@/components/Detay";
import { MagazaSaglayici } from "@/components/Magaza";
import { kodOzeti } from "@/lib/oneri";
import { bas, bilesenOrtami, govde, istek, yaz } from "./bilesen-yardim";
import { araba } from "./yardim";

bilesenOrtami();

describe("Detay", () => {
  it("aday yokken uydurma öneri göstermez; ek bütçe sunucuya aynen gider", async () => {
    const ilan = araba("s", { baslik: "Baktığım Egea" });
    istek.mockImplementation(async (yol, ayar) => yol === "/api/detay"
      ? Response.json({ ilan, benzer: null, ust: null, ekButce: JSON.parse(String(ayar.body)).ekButce ?? 100_000 })
      : Response.json({ kaynak: "kod", neden: "anahtar-yok", ozet: kodOzeti(ilan, null, null, {}) }));
    render(<MagazaSaglayici kaynak="demo"><Detay id="s" /></MagazaSaglayici>);
    expect(istek).not.toHaveBeenCalled();

    await bas("İlanı Getir");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Baktığım Egea");
    expect(screen.getByText("Yeterince benzer ilan yok.")).toBeTruthy();
    expect(screen.getByText("Bu bütçe farkına değecek ilan bulamadım.")).toBeTruthy();

    const once = istek.mock.calls.length;
    yaz(/En fazla ne kadar/, "50.000");
    await bas("Buna göre bul");
    expect(istek.mock.calls[once][0]).toBe("/api/detay");
    expect(govde(once).ekButce).toBe(50_000);
  });
});
