import { HfInference } from "@huggingface/inference";

// Chat completions through Groq, Mistral or Hugging Face.
//
// The provider is the first one with a key set: GROQ_API_KEY, MISTRAL_API_KEY,
// then HF_TOKEN. AI_PROVIDER=groq|mistral|huggingface overrides the choice.
//
// Groq and Mistral retire models regularly, so unless AI_MODEL is set the model
// is picked at runtime: the first `preferred` model the key can use, otherwise
// the first available chat model.

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

type OpenAIProvider = "groq" | "mistral";
type Provider = OpenAIProvider | "huggingface";

const OPENAI_COMPATIBLE: Record<OpenAIProvider, { base: string; keyEnv: string; preferred: string[] }> = {
  groq: {
    base: "https://api.groq.com/openai/v1",
    keyEnv: "GROQ_API_KEY",
    preferred: [
      "openai/gpt-oss-120b",
      "llama-3.3-70b-versatile",
      "moonshotai/kimi-k2-instruct",
      "openai/gpt-oss-20b",
      "llama-3.1-8b-instant",
    ],
  },
  mistral: {
    base: "https://api.mistral.ai/v1",
    keyEnv: "MISTRAL_API_KEY",
    preferred: ["mistral-medium-latest", "mistral-small-latest", "mistral-large-latest"],
  },
};

const NON_CHAT = /whisper|tts|guard|embed|moderation|ocr|playai|orpheus|compound|audio|vision/i;
const modelCache: Partial<Record<OpenAIProvider, string>> = {};

function pickProvider(): Provider {
  const requested = process.env.AI_PROVIDER?.toLowerCase();
  if (requested === "groq" || requested === "mistral" || requested === "huggingface") return requested;
  if (process.env.GROQ_API_KEY) return "groq";
  if (process.env.MISTRAL_API_KEY) return "mistral";
  if (process.env.HF_TOKEN) return "huggingface";
  throw new Error("No AI provider configured: set GROQ_API_KEY, MISTRAL_API_KEY or HF_TOKEN.");
}

async function resolveModel(name: OpenAIProvider, apiKey: string) {
  if (process.env.AI_MODEL) return process.env.AI_MODEL;
  const cached = modelCache[name];
  if (cached) return cached;

  const res = await fetch(`${OPENAI_COMPATIBLE[name].base}/models`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!res.ok) throw new Error(`${name} models API error ${res.status}`);
  const data = (await res.json()) as { data?: { id: string; active?: boolean }[] };
  const available = (data.data ?? []).filter((m) => m.active !== false).map((m) => m.id);

  const chosen =
    OPENAI_COMPATIBLE[name].preferred.find((id) => available.includes(id)) ??
    available.find((id) => !NON_CHAT.test(id));
  if (!chosen) throw new Error(`No chat model available on ${name}`);
  modelCache[name] = chosen;
  return chosen;
}

export async function chat(messages: ChatMessage[], maxTokens = 4000): Promise<string> {
  const name = pickProvider();

  if (name === "huggingface") {
    const hf = new HfInference(process.env.HF_TOKEN);
    const res = await hf.chatCompletion({
      model: process.env.AI_MODEL || process.env.HF_MODEL || "Qwen/Qwen2.5-72B-Instruct",
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      max_tokens: maxTokens,
    });
    return res.choices[0]?.message?.content ?? "";
  }

  const provider = OPENAI_COMPATIBLE[name];
  const apiKey = process.env[provider.keyEnv]!;
  const res = await fetch(`${provider.base}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: await resolveModel(name, apiKey),
      messages,
      temperature: 0.6,
      max_tokens: maxTokens,
    }),
  });

  if (!res.ok) {
    // A retired model: forget it so the next call picks a current one.
    if (res.status === 404 || res.status === 400) delete modelCache[name];
    const detail = await res.text().catch(() => "");
    throw new Error(`${name} API error ${res.status}: ${detail.slice(0, 300)}`);
  }

  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content ?? "";
}

export async function aiProviderInfo() {
  const name = pickProvider();
  if (name === "huggingface") {
    return { provider: name, model: process.env.AI_MODEL || process.env.HF_MODEL || "Qwen/Qwen2.5-72B-Instruct" };
  }
  return { provider: name, model: await resolveModel(name, process.env[OPENAI_COMPATIBLE[name].keyEnv]!) };
}
