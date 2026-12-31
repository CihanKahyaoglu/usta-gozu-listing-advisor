// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Arama } from "@/components/Arama";
import { MagazaSaglayici } from "@/components/Magaza";
import { bas, bilesenOrtami, govde, ilerlet, istek, yaz } from "./bilesen-yardim";
import { araba } from "./yardim";

bilesenOrtami();
const ac = (adres = "/") => {
  history.replaceState(null, "", adres);
  istek.mockImplementation(async () => Response.json({ ilanlar: [araba("a1", { baslik: "Temiz Egea" })], guncelleme: Date.now(), bilgisiEksik: 0, gevsetmeler: [] }));
  return render(<MagazaSaglayici kaynak="demo"><Arama /></MagazaSaglayici>);
};

describe("Arama", () => {
  it("hiç kriter yokken istek gitmez, tür ve fiyat sorulur", async () => {
    ac();
    await bas("İlanları Getir");
    const p = screen.getByRole("dialog");
    expect(p.textContent).toContain("eksik");
    expect(within(p).getByText("Araba mı, ev mi?")).toBeTruthy();
    expect(within(p).getByLabelText(/En yüksek fiyat/)).toBeTruthy();
    expect(within(p).getByRole<HTMLButtonElement>("button", { name: "İlanları Getir" }).disabled).toBe(true);
    expect(istek).not.toHaveBeenCalled();
  });

  it("evde satılık/kiralık ve il de sorulur, tamamlanınca tek istek gider", async () => {
    ac("/?tur=ev&fiyatMax=5000000");
    await bas("İlanları Getir");
    expect(istek).not.toHaveBeenCalled();
    const p = screen.getByRole("dialog");
    expect(within(p).queryByLabelText(/En yüksek fiyat/)).toBeNull();
    fireEvent.change(within(p).getByLabelText(/Satılık mı/), { target: { value: "satılık" } });
    fireEvent.change(within(p).getByLabelText(/^İl/), { target: { value: "Ankara" } });
    await bas("İlanları Getir", p);
    expect(istek).toHaveBeenCalledTimes(1);
    expect(govde(0).kriterler).toEqual({ tur: "ev", fiyatMax: 5_000_000, islem: "satılık", il: "Ankara" });
  });

  it("tür değişince form alanları ve kriterler değişir", async () => {
    ac("/?tur=araba&fiyatMax=1000000&marka=Fiat");
    expect(screen.getByLabelText<HTMLInputElement>("Marka").value).toBe("Fiat");
    expect(screen.queryByLabelText("Oda sayısı")).toBeNull();
    await bas("Ev");
    expect(screen.queryByLabelText("Marka")).toBeNull();
    expect(screen.getByLabelText("Oda sayısı")).toBeTruthy();
    expect(screen.getByLabelText(/Satılık mı/)).toBeTruthy();
    expect(location.search).toBe("?tur=ev");
    await bas("Araba");
    expect(screen.getByLabelText<HTMLInputElement>("Marka").value).toBe("");
    expect(istek).not.toHaveBeenCalled();
  });

  it("yalnız düğmeye basınca istek gider; bekleme, odak ve kriter değişikliği istek doğurmaz", async () => {
    ac("/?tur=araba&fiyatMax=1200000");
    await ilerlet(60 * 60_000);
    expect(istek).not.toHaveBeenCalled();

    await bas("İlanları Getir");
    expect(istek).toHaveBeenCalledTimes(1);
    expect(govde(0).yenile).toBe(false);
    expect(screen.getByText("Temiz Egea")).toBeTruthy();

    await ilerlet(60 * 60_000);
    fireEvent.focus(window);
    fireEvent(document, new Event("visibilitychange"));
    yaz("Marka", "Honda");
    await ilerlet(60 * 60_000);
    expect(istek).toHaveBeenCalledTimes(1);

    await bas("Yenile");
    expect(istek).toHaveBeenCalledTimes(2);
    expect(govde(1).yenile).toBe(true);
  });
});
