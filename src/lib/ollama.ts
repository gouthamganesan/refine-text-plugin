import { RefinementOptions } from "./types";
import { buildPrompt, REFINEMENT_JSON_SCHEMA } from "./prompt";
import { OLLAMA_CONFIG } from "./constants";
import { createLogger, RefinementLogger } from "./logger";

interface RefinementResponse {
  refined_text: string;
}

/**
 * Extracts JSON from response text, handling cases where model adds extra text
 */
function extractJSON(response: string, logger: RefinementLogger): RefinementResponse {
  logger.log("JSON_EXTRACTION_START", `Raw response length: ${response.length} chars\n\n${response}`);

  let cleaned = response.trim();
  
  // Try to find JSON object in the response
  // Look for { ... } pattern
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  
  if (jsonMatch) {
    try {
      const jsonText = jsonMatch[0];
      logger.log("JSON_FOUND", `Extracted JSON: ${jsonText.substring(0, 200)}...`);
      
      const parsed = JSON.parse(jsonText) as RefinementResponse;
      
      if (!parsed.refined_text || typeof parsed.refined_text !== "string") {
        throw new Error("JSON missing 'refined_text' field or invalid type");
      }
      
      logger.log("JSON_PARSED_SUCCESS", `Parsed successfully. Refined text length: ${parsed.refined_text.length} chars`);
      return parsed;
    } catch (parseError) {
      logger.log("JSON_PARSE_ERROR", `Failed to parse JSON: ${parseError instanceof Error ? parseError.message : String(parseError)}`);
      throw new Error(`Invalid JSON response: ${parseError instanceof Error ? parseError.message : String(parseError)}`);
    }
  }
  
  // If no JSON found, try parsing the whole response
  try {
    const parsed = JSON.parse(cleaned) as RefinementResponse;
    if (parsed.refined_text && typeof parsed.refined_text === "string") {
      logger.log("JSON_PARSED_FULL_RESPONSE", "Parsed full response as JSON");
      return parsed;
    }
    throw new Error("Response is JSON but missing 'refined_text' field");
  } catch {
    logger.log("NO_JSON_FOUND", "No valid JSON found in response");
    throw new Error("Response does not contain valid JSON. Expected format: {\"refined_text\": \"...\"}");
  }
}

/**
 * Refines text using Ollama API with structured JSON output.
 * Uses structured outputs to get exactly what we need without cleanup.
 */
export async function refineTextWithOllama(text: string, options: RefinementOptions): Promise<string> {
  // Create a new logger instance for this refinement call
  const logger = createLogger();
  
  // Log input
  logger.log("INPUT_TEXT", text);
  logger.log("INPUT_OPTIONS", JSON.stringify(options, null, 2));

  // Trim input text to remove unnecessary spaces
  const trimmedText = text.trim();
  
  const prompt = buildPrompt(trimmedText, options);
  logger.log("PROMPT_GENERATED", `Prompt length: ${prompt.length} chars\n\n${prompt}`);

  logger.log("API_REQUEST", `Sending request to ${OLLAMA_CONFIG.BASE_URL} with model ${OLLAMA_CONFIG.MODEL}`);
  logger.log("JSON_SCHEMA", JSON.stringify(REFINEMENT_JSON_SCHEMA, null, 2));

  const response = await fetch(OLLAMA_CONFIG.BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: OLLAMA_CONFIG.MODEL,
      prompt: prompt,
      stream: false,
      // Use format parameter to request JSON output (Ollama supports this)
      format: "json",
      // Minimal stop sequences - JSON should naturally stop at closing brace
      stop: ["\n\n", "\nText to refine:", "\nRespond with JSON:"],
    }),
  });

  if (!response.ok) {
    throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
  }

  const data = (await response.json()) as { response?: string; error?: string };

  if (data.error) {
    throw new Error(`Ollama error: ${data.error}`);
  }

  if (!data.response) {
    logger.log("API_ERROR", "No response from Ollama");
    throw new Error("No response from Ollama");
  }

  logger.log("API_RESPONSE_RAW", `Response length: ${data.response.length} chars\n\n${data.response}`);

  // Extract JSON from response
  const parsedResponse = extractJSON(data.response, logger);
  
  const refinedText = parsedResponse.refined_text.trim();
  
  logger.log("SUCCESS", `Final refined text (${refinedText.length} chars):\n\n${refinedText}`);
  
  // Save logs before returning
  await logger.save();
  
  return refinedText;
}
