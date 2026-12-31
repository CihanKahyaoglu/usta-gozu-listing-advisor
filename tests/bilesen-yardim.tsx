import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

export const istek = vi.fn<(yol: string, ayar: RequestInit) => Promise<Response>>();
export const govde = (n: number) => JSON.parse(String(istek.mock.calls[n][1].body));

/** Zamanlayıcılar sahte: bir saat ileri sarıp gizli bir sorgu olup olmadığı görülebilir. */
export function bilesenOrtami() {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", istek);
    istek.mockReset();
    localStorage.clear();
    history.replaceState(null, "", "/");
    // jsdom sürümü <dialog> yöntemlerini desteklemiyorsa
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.open = true; };
    HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) { this.open = false; this.dispatchEvent(new Event("close")); };
  });
  afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });
}
export const ilerlet = (ms = 50) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
export const bas = async (ad: string | RegExp, kok: HTMLElement = document.body) => {
  fireEvent.click(within(kok).getByRole("button", { name: ad }));
  await ilerlet();
};
export const yaz = (etiket: string | RegExp, deger: string) => fireEvent.change(screen.getByLabelText(etiket), { target: { value: deger } });
