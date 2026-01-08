import { RefinementOptions } from "./types";
import { PRESET_CATEGORIES } from "./constants";

/**
 * Builds a prompt for Ollama using structured output (JSON format).
 * This ensures we get exactly what we need without cleanup.
 */
export function buildPrompt(text: string, options: RefinementOptions): string {
  const { presets = [], customInstructions = "" } = options;

  // Categorize presets
  const tone = presets.filter((p) => PRESET_CATEGORIES.TONE.includes(p as any));
  const length = presets.filter((p) => PRESET_CATEGORIES.LENGTH.includes(p as any));
  const environment = presets.filter((p) => PRESET_CATEGORIES.ENVIRONMENT.includes(p as any));
  const intent = presets.filter((p) => PRESET_CATEGORIES.INTENT.includes(p as any));

  // Build style requirements
  const styleRequirements: string[] = [];
  
  if (tone.length > 0) {
    styleRequirements.push(`Tone: ${tone.join(", ")}`);
  }
  if (length.length > 0) {
    styleRequirements.push(`Length: ${length.join(", ")}`);
  }
  if (environment.length > 0) {
    styleRequirements.push(`Environment: ${environment.join(", ")}`);
  }
  if (intent.length > 0) {
    styleRequirements.push(`Intent: ${intent.join(", ")}`);
  }
  if (customInstructions.trim()) {
    styleRequirements.push(`Custom: ${customInstructions.trim()}`);
  }

  const styleGuidance = styleRequirements.length > 0 
    ? `\nStyle requirements: ${styleRequirements.join("; ")}`
    : "";

  const prompt = `You are a text refinement assistant. Your task is to rewrite the provided text to make it clearer, more professional, and better structured while preserving the original meaning.

${styleGuidance}

CRITICAL: You MUST respond with valid JSON only, using this exact format:
{
  "refined_text": "your refined text here"
}

Do not include any explanations, comments, or text outside the JSON. Output ONLY the JSON object.

Text to refine:
${text.trim()}

Respond with JSON:`;

  return prompt;
}

/**
 * JSON schema for structured output validation
 */
export const REFINEMENT_JSON_SCHEMA = {
  type: "object",
  properties: {
    refined_text: {
      type: "string",
      description: "The refined and improved version of the input text",
    },
  },
  required: ["refined_text"],
  additionalProperties: false,
};
