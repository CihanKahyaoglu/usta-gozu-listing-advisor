import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";

export interface Istek {
  /** Kullanıcının kendi anahtarı ya da .env dosyasındaki */
  anahtar: string;
  sistem: string;
  kullanici: string;
  /** Verilirse sağlayıcıdan bu biçimde JSON istenir. Yanıt yine de çağıran tarafta doğrulanır. */
  sema?: z.ZodType;
}

const env = (ad: string) => process.env[ad]?.trim() || undefined;
const SURE = 90_000;

export async function tamamla(istek: Istek): Promise<string> {
  const saglayici = env("AI_SAGLAYICI") ?? "anthropic";
  if (saglayici === "anthropic") return anthropic(istek);
  if (saglayici === "openai-uyumlu") return openaiUyumlu(istek);
  throw new Error(`AI_SAGLAYICI geçersiz: ${saglayici}`);
}

async function anthropic({ anahtar, sistem, kullanici, sema }: Istek) {
  const istemci = new Anthropic({ apiKey: anahtar, baseURL: env("AI_ADRES"), timeout: SURE, maxRetries: 1 });
  const y = await istemci.messages.create({
    model: env("AI_MODEL") ?? "claude-opus-5-6",
    max_tokens: 16_000,
    system: sistem,
    messages: [{ role: "user", content: kullanici }],
    ...(sema ? { output_config: { format: zodOutputFormat(sema) } } : {}),
  });
  if (y.stop_reason !== "end_turn") throw new Error(`Yanıt tamamlanmadı: ${y.stop_reason}`);
  return y.content.map((b) => (b.type === "text" ? b.text : "")).join("");
}

/** /chat/completions sunan diğer sağlayıcılar için. */
async function openaiUyumlu({ anahtar, sistem, kullanici }: Istek) {
  const adres = env("AI_ADRES"), model = env("AI_MODEL");
  if (!adres || !model) throw new Error("openai-uyumlu sağlayıcı için AI_ADRES ve AI_MODEL gerekli");
  const y = await fetch(`${adres.replace(/\/+$/, "")}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${anahtar}` },
    body: JSON.stringify({
      model,
      response_format: { type: "json_object" },
      messages: [{ role: "system", content: sistem }, { role: "user", content: kullanici }],
    }),
    signal: AbortSignal.timeout(SURE),
  });
  if (!y.ok) throw new Error(`Yapay zekâ sağlayıcısı ${y.status} döndürdü`);
  const v = (await y.json()) as { choices?: { message?: { content?: string } }[] };
  return v.choices?.[0]?.message?.content ?? "";
}

/** Ücretsiz model listesi ucuyla anahtarın geçerli olup olmadığına bakar. */
export async function anahtarDene(anahtar: string): Promise<"gecerli" | "red" | "ulasilamadi"> {
  const redMi = (durum: unknown) => durum === 401 || durum === 403;
  try {
    if ((env("AI_SAGLAYICI") ?? "anthropic") === "anthropic") {
      await new Anthropic({ apiKey: anahtar, baseURL: env("AI_ADRES"), timeout: 15_000, maxRetries: 0 }).models.list({ limit: 1 });
      return "gecerli";
    }
    const y = await fetch(`${env("AI_ADRES")?.replace(/\/+$/, "")}/models`, { headers: { Authorization: `Bearer ${anahtar}` }, signal: AbortSignal.timeout(15_000) });
    // Model listesi sunmayan sağlayıcıda anahtar ilk yorumda sınanır.
    return y.ok || y.status === 404 ? "gecerli" : redMi(y.status) ? "red" : "ulasilamadi";
  } catch (e) {
    return e instanceof Anthropic.APIError && redMi(e.status) ? "red" : "ulasilamadi";
  }
}

/** Kod bloğu işareti veya çevresinde metin olsa da ilk JSON nesnesini okur. */
export function jsonOku(metin: string): unknown {
  const bas = metin.indexOf("{"), son = metin.lastIndexOf("}");
  if (bas === -1 || son <= bas) throw new Error("Yanıtta JSON yok");
  return JSON.parse(metin.slice(bas, son + 1));
}
