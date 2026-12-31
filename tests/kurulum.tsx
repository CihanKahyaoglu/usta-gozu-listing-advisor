import { vi } from "vitest";

// Next yönlendiricisinin yerine adres çubuğunu okuyan sade karşılıklar.
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(location.search),
  usePathname: () => location.pathname,
}));
vi.mock("next/link", () => ({
  default: ({ prefetch: _p, ...x }: React.ComponentProps<"a"> & { prefetch?: boolean }) => <a {...x} />,
}));
