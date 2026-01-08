import { getSelectedText } from "@raycast/api";

/**
 * Gets the selected text from the frontmost application using Raycast's native API.
 * Throws an error if no text is selected.
 */
export async function getSelectedTextReliable(): Promise<string> {
  try {
    const text = await getSelectedText();
    
    if (!text || text.trim().length === 0) {
      throw new Error("No text selected. Please select text in your application and try again.");
    }
    
    return text.trim();
  } catch (error) {
    // Re-throw with a clear error message
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    if (errorMessage.includes("No text selected") || errorMessage.includes("rejected")) {
      throw new Error("No text selected. Please select text in your application and try again.");
    }
    
    throw new Error(`Failed to get selected text: ${errorMessage}`);
  }
}
