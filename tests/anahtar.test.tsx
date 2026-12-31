// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AnahtarKapisi, useAnahtar } from "@/components/AnahtarKapisi";
import { bas, bilesenOrtami, govde, istek, yaz } from "./bilesen-yardim";

bilesenOrtami();
const Dugme = () => { const { ac, surum } = useAnahtar(); return <button type="button" onClick={ac}>Aç {surum}</button>; };
const kur = (durum: "yok" | "kullanici", sor: boolean) => render(<AnahtarKapisi ilkDurum={durum} sor={sor}><Dugme /></AnahtarKapisi>);

describe("API anahtarı ekranı", () => {
  it("anahtar kayıtlıysa açılışta çıkmaz", () => {
    kur("kullanici", false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("anahtarsız devam edince kapanır", async () => {
    istek.mockImplementation(async () => Response.json({ durum: "yok" }));
    kur("yok", true);
    await bas("API anahtarsız devam et");
    expect(govde(0)).toEqual({ anahtarsiz: true });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("seçim yapılmadan kapanmaz, boş anahtar gönderilmez", async () => {
    kur("yok", true);
    screen.getByRole<HTMLDialogElement>("dialog").close();
    await bas("Tamam");
    expect(screen.getByRole<HTMLDialogElement>("dialog").open).toBe(true);
    expect(screen.getByRole("alert").textContent).toContain("Anahtarını yaz");
    expect(istek).not.toHaveBeenCalled();
  });
  it("reddedilen anahtarda ekranda kalır, kabul edilince kapanır ve yorum yenilenir", async () => {
    istek.mockImplementationOnce(async () => Response.json({ hata: "Kabul edilmedi" }, { status: 400 }))
      .mockImplementationOnce(async () => Response.json({ durum: "kullanici" }));
    kur("yok", true);
    yaz("API anahtarı", "deneme-anahtari");
    await bas("Tamam");
    expect(screen.getByRole("alert").textContent).toBe("Kabul edilmedi");
    await bas("Tamam");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByText("Aç 1")).toBeTruthy();
    // Tarayıcı deposuna yazılmaz.
    expect(JSON.stringify({ ...localStorage })).not.toContain("deneme-anahtari");
  });
  it("üstteki düğmeyle açılınca vazgeçilebilir", async () => {
    kur("kullanici", false);
    await bas("Aç 0");
    expect(screen.getByRole("button", { name: "Kayıtlı anahtarımı sil" })).toBeTruthy();
    await bas("Vazgeç");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
