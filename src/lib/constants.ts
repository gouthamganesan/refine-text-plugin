export const PRESET_CATEGORIES = {
  TONE: ["casual", "formal", "friendly", "professional", "concise", "detailed"],
  LENGTH: ["shorten", "lengthen"],
  ENVIRONMENT: ["LinkedIn DMs", "Professional Email", "Professional Message", "Personal Message"],
  INTENT: ["convince", "apologize", "clarify"],
} as const;

export const OLLAMA_CONFIG = {
  BASE_URL: "http://localhost:11434/api/generate",
  MODEL: "gemma3:1b",
} as const;
