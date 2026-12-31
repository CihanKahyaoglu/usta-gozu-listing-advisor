import type { NextConfig } from "next";

const config: NextConfig = {
  // İstem dosyaları çalışma anında okunur; paketlenmiş sürümde de bulunsun.
  outputFileTracingIncludes: { "/api/usta": ["./prompts/usta.md"], "/api/ayikla": ["./prompts/ayikla.md"] },
  poweredByHeader: false,
  // İçerik güvenlik politikası her istekte değiştiği için proxy.ts içinde.
  headers: async () => [{
    source: "/:yol*",
    headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    ],
  }],
};
export default config;
