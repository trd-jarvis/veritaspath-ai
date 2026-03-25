const requiredKeys = ["XAI_API_KEY", "GEMINI_API_KEY"] as const;

export type RequiredEnvKey = (typeof requiredKeys)[number];

export type EnvContractStatus = {
  hasXai: boolean;
  hasGemini: boolean;
  missing: RequiredEnvKey[];
  ready: boolean;
};

export function getEnvContractStatus(): EnvContractStatus {
  const missing = requiredKeys.filter((key) => !process.env[key]);

  return {
    hasXai: Boolean(process.env.XAI_API_KEY),
    hasGemini: Boolean(process.env.GEMINI_API_KEY),
    missing,
    ready: missing.length === 0,
  };
}

export function getOptionalEnv() {
  return {
    xaiBaseUrl: process.env.XAI_BASE_URL ?? "https://api.x.ai/v1",
    geminiBaseUrl:
      process.env.GEMINI_BASE_URL ??
      "https://generativelanguage.googleapis.com/v1beta/models",
  };
}
