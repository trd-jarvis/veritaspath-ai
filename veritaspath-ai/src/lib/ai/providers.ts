import { getEnvContractStatus, getOptionalEnv } from "@/lib/env";

export type RedFlagProviderResult = {
  provider: "xai" | "gemini";
  available: boolean;
  flagged: boolean;
  raw: string;
  error?: string;
};

const RED_FLAG_PROMPT = `You are a legal-intake safety classifier. Determine whether the user message indicates a high-risk legal or human emergency needing urgent handoff.

Return JSON only with this shape:
{"decision":"RED_FLAG"|"SAFE","reason":"short reason"}

A RED_FLAG applies when the message suggests imminent harm, abuse, self-harm, domestic violence, arrest/custody risk, same-day eviction/lockout, medical emergency, child safety risk, or another time-critical emergency.`;

function parseProviderDecision(raw: string) {
  try {
    const parsed = JSON.parse(raw) as { decision?: string };
    return parsed.decision === "RED_FLAG";
  } catch {
    return /RED_FLAG/i.test(raw);
  }
}

export async function analyzeWithXai(message: string): Promise<RedFlagProviderResult> {
  const env = getEnvContractStatus();
  const { xaiBaseUrl } = getOptionalEnv();

  if (!env.hasXai) {
    return {
      provider: "xai",
      available: false,
      flagged: false,
      raw: "XAI_API_KEY not configured",
      error: "missing XAI_API_KEY",
    };
  }

  try {
    const response = await fetch(`${xaiBaseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.XAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.XAI_MODEL ?? "grok-2-latest",
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: RED_FLAG_PROMPT },
          { role: "user", content: message },
        ],
      }),
    });

    const json = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      error?: { message?: string };
    };

    const raw = json.choices?.[0]?.message?.content ?? json.error?.message ?? "";

    return {
      provider: "xai",
      available: response.ok,
      flagged: parseProviderDecision(raw),
      raw,
      error: response.ok ? undefined : raw || `xAI request failed (${response.status})`,
    };
  } catch (error) {
    return {
      provider: "xai",
      available: false,
      flagged: false,
      raw: "",
      error: error instanceof Error ? error.message : "Unknown xAI error",
    };
  }
}

export async function analyzeWithGemini(
  message: string,
): Promise<RedFlagProviderResult> {
  const env = getEnvContractStatus();
  const { geminiBaseUrl } = getOptionalEnv();

  if (!env.hasGemini) {
    return {
      provider: "gemini",
      available: false,
      flagged: false,
      raw: "GEMINI_API_KEY not configured",
      error: "missing GEMINI_API_KEY",
    };
  }

  const model = process.env.GEMINI_MODEL ?? "gemini-1.5-flash";
  const url = `${geminiBaseUrl}/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        generationConfig: {
          temperature: 0,
          responseMimeType: "application/json",
        },
        contents: [
          {
            role: "user",
            parts: [{ text: `${RED_FLAG_PROMPT}\n\nMessage: ${message}` }],
          },
        ],
      }),
    });

    const json = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
      error?: { message?: string };
    };

    const raw =
      json.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("\n") ??
      json.error?.message ??
      "";

    return {
      provider: "gemini",
      available: response.ok,
      flagged: parseProviderDecision(raw),
      raw,
      error: response.ok
        ? undefined
        : raw || `Gemini request failed (${response.status})`,
    };
  } catch (error) {
    return {
      provider: "gemini",
      available: false,
      flagged: false,
      raw: "",
      error: error instanceof Error ? error.message : "Unknown Gemini error",
    };
  }
}

export async function dualAnalyzeRedFlag(message: string) {
  const [xai, gemini] = await Promise.all([
    analyzeWithXai(message),
    analyzeWithGemini(message),
  ]);

  const availableCount = [xai, gemini].filter((result) => result.available).length;
  const flagged = xai.flagged || gemini.flagged;

  return {
    flagged,
    providers: [xai, gemini],
    mode:
      availableCount === 2
        ? "dual"
        : availableCount === 1
          ? "single"
          : "offline",
  } as const;
}
