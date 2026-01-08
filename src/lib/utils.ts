import { Clipboard, getSelectedText } from "@raycast/api";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

/**
 * Gets the selected text from the frontmost application reliably.
 * Prioritizes Raycast's native API, falls back to AppleScript if needed.
 */
export async function getSelectedTextReliable(): Promise<string> {
  // Method 1: Try Raycast's native API first (recommended)
  // This API handles clipboard management internally
  try {
    const text = await getSelectedText();
    
    if (text && text.trim().length > 0) {
      return text.trim();
    }
    
    // If we get empty text, fall through to fallback methods
  } catch (nativeError) {
    // Native API failed, will try fallback methods
    console.log("Raycast native API failed, trying fallback:", nativeError);
  }

  // Method 2: Fallback to AppleScript + Raycast Clipboard API
  return await getSelectedTextViaAppleScript();
}

/**
 * Fallback method to get selected text using AppleScript + Raycast Clipboard API.
 * Only used when Raycast's native getSelectedText() fails.
 * Uses Cmd+C simulation and reads clipboard using Raycast API (handles non-text data gracefully).
 */
async function getSelectedTextViaAppleScript(): Promise<string> {
  // Save current clipboard content to restore later
  let originalClipboard = "";
  try {
    const clipboardContent = await Clipboard.readText();
    originalClipboard = clipboardContent || "";
  } catch {
    // Clipboard might be empty or contain non-text, that's okay
    originalClipboard = "";
  }

  try {
    // Clear clipboard to ensure we get fresh selected text
    await Clipboard.clear();
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Use AppleScript to simulate Cmd+C (copy selected text)
    const copyScript = `
      tell application "System Events"
        keystroke "c" using command down
      end tell
    `;

    // Execute AppleScript to copy selected text
    await execAsync(`osascript -e '${copyScript.replace(/'/g, "'\\''")}'`);
    
    // Wait for clipboard to update
    await new Promise((resolve) => setTimeout(resolve, 200));

    // Use Raycast's Clipboard API to read (handles non-text data gracefully)
    let text: string | undefined;
    try {
      text = await Clipboard.readText();
    } catch (clipboardError) {
      // Restore clipboard before throwing
      await restoreClipboard(originalClipboard);
      throw new Error("Clipboard contains non-text data (image or file). Please select text in your application and try again.");
    }

    if (!text || text.trim().length === 0) {
      await restoreClipboard(originalClipboard);
      throw new Error("No text selected. Please select text in your application and try again.");
    }

    // Verify we got new text (not the old clipboard)
    if (originalClipboard && text === originalClipboard) {
      await restoreClipboard(originalClipboard);
      throw new Error("No text selected or got old clipboard content. Please select text first.");
    }

    // Restore original clipboard after a brief delay
    await restoreClipboard(originalClipboard);

    return text.trim();
  } catch (error) {
    // Restore clipboard on error
    await restoreClipboard(originalClipboard);
    
    // Provide helpful error messages
    const errorMessage = error instanceof Error ? error.message : String(error);
    if (errorMessage.includes("expected type") || errorMessage.includes("-1700") || errorMessage.includes("Can't make")) {
      throw new Error("Clipboard contains non-text data (image or file). Please select text in your application and try again.");
    }
    throw error;
  }
}

/**
 * Helper function to restore clipboard content
 */
async function restoreClipboard(content: string): Promise<void> {
  if (!content) return;
  
  setTimeout(async () => {
    try {
      await Clipboard.copy(content);
    } catch {
      // Ignore restore errors - not critical
    }
  }, 200);
}
