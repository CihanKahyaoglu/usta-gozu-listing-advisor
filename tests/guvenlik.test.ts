import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { NextRequest } from "next/server";
import { ApiKaynak } from "@/lib/kaynak/api";
import { gizle, hataYaz } from "@/lib/sunucu/gunluk";
import { govdeOku, izinVar, koru } from "@/lib/sunucu/istek";
import { proxy } from "@/proxy";

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
const iste = (body: BodyInit, tur = "application/json") =>
  new Request("http://localhost/api", { method: "POST", body, headers: { "content-type": tur }, duplex: "half" } as RequestInit);

describe("istek gövdesi", () => {
  const durum = async (r: Request) => (await koru(async () => Response.json(await govdeOku(r, z.object({ a: z.string() }))))).status;
  it("yalnız JSON türünü kabul eder", async () => {
    expect(await durum(iste('{"a":"ş"}', "application/json; charset=utf-8"))).toBe(200);
    expect(await durum(iste('{"a":"b"}', "text/plain"))).toBe(415);
    expect(await durum(iste("a=b", "application/x-www-form-urlencoded"))).toBe(415);
  });
  it("Content-Length olmadan akan büyük gövdeyi okumayı bırakır", async () => {
    let parca = 0;
    const akis = new ReadableStream({ pull(c) { if (++parca > 500) c.close(); else c.enqueue(new Uint8Array(100_000).fill(32)); } });
    expect(await durum(iste(akis))).toBe(413);
    expect(parca).toBeLessThan(30);
  });
});

it("başlık uydurarak IP değiştirmek toplam yapay zekâ sınırını aşırmaz", () => {
  vi.stubEnv("USTA_TOPLAM_SINIR", "5");
  const sonuc = Array.from({ length: 8 }, (_, i) => izinVar(new Request("http://localhost", { headers: { "x-forwarded-for": `10.0.0.${i}` } })));
  expect(sonuc.filter(Boolean)).toHaveLength(5);
});

it("günlükte anahtar görünmez", () => {
  const yaz = vi.spyOn(console, "error").mockImplementation(() => {});
  const sahte = ["sk", "deneme", "a1b2c3d4e5f6g7h8"].join("-");
  hataYaz("Hata:", new Error(`Incorrect API key provided: ${sahte}`));
  expect(JSON.stringify(yaz.mock.calls)).not.toContain("a1b2c3");
  expect(gizle(`Authorization: Bearer ${"z".repeat(12)}`)).toBe("Authorization: Bearer [gizli]");
  expect(gizle("Yanıt tamamlanmadı: max_tokens")).toBe("Yanıt tamamlanmadı: max_tokens");
});

it("ilan kimliği sağlayıcının üst yoluna çıkamaz", async () => {
  const f = vi.fn();
  vi.stubGlobal("fetch", f);
  expect(await new ApiKaynak("https://ornek.test/v1", "x").detay("..")).toBeNull();
  expect(f).not.toHaveBeenCalled();
});

it("sayfalara her istekte değişen nonce ile CSP eklenir", () => {
  const al = () => proxy(new NextRequest("http://localhost/")).headers.get("content-security-policy") ?? "";
  const a = al();
  expect(a).toMatch(/script-src 'self' 'nonce-[A-Za-z0-9+/=]+' 'strict-dynamic'/);
  expect(a).not.toMatch(/script-src[^;]*unsafe-inline/);
  expect(a).toContain("frame-ancestors 'none'");
  expect(al()).not.toBe(a);
});

it("bozuk kodlanmış adres 400 alır", () => {
  expect(proxy(new NextRequest("http://localhost/ilan/%E0%A4%A")).status).toBe(400);
  expect(proxy(new NextRequest("http://localhost/ilan/%25")).status).toBe(200);
});
