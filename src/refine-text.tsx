import { Form, ActionPanel, Action, Clipboard, showToast, Toast, closeMainWindow, popToRoot } from "@raycast/api";
import { useEffect, useState } from "react";
import { getSelectedTextReliable } from "./lib/utils";
import { refineTextWithOllama } from "./lib/ollama";
import { FormValues } from "./lib/types";

export default function Command() {
  const [originalText, setOriginalText] = useState<string>("");
  const [customInstructions, setCustomInstructions] = useState<string>("");
  const [presets, setPresets] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSelectedText() {
      try {
        const text = await getSelectedTextReliable();
        // Trim unnecessary spaces around the input text
        setOriginalText(text.trim());
        setIsLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to get selected text");
        setIsLoading(false);
      }
    }

    fetchSelectedText();
  }, []);

  async function handleSubmit(values: FormValues) {
    if (!values.originalText || values.originalText.trim().length === 0) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Error",
        message: "No text to refine",
      });
      return;
    }

    try {
      await showToast({
        style: Toast.Style.Animated,
        title: "Refining text...",
      });

      const refined = await refineTextWithOllama(values.originalText, {
        presets: values.presets,
        customInstructions: values.customInstructions,
      });

      // Paste the refined text at the cursor position
      await Clipboard.paste(refined);
      await popToRoot({ clearSearchBar: true });
      await closeMainWindow();
      await showToast({
        style: Toast.Style.Success,
        title: "Refined text pasted",
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to refine text";
      await popToRoot({ clearSearchBar: true });
      await closeMainWindow();
      await showToast({
        style: Toast.Style.Failure,
        title: "Error",
        message: errorMessage.includes("Ollama") || errorMessage.includes("fetch")
          ? "Make sure Ollama is running and model 'gemma3:1b' is available"
          : errorMessage,
      });
    }
  }

  if (isLoading) {
    return (
      <Form
        actions={
          <ActionPanel>
            <Action.SubmitForm title="Loading..." onSubmit={() => {}} />
          </ActionPanel>
        }
      >
        <Form.Description title="Status" text="Getting selected text..." />
      </Form>
    );
  }

  if (error) {
    return (
      <Form
        actions={
          <ActionPanel>
            <Action.SubmitForm title="Error" onSubmit={() => {}} />
          </ActionPanel>
        }
      >
        <Form.Description
          title="Error"
          text={
            error.includes("Ollama") || error.includes("fetch")
              ? "Make sure Ollama is running locally and the model 'gemma3:1b' is available.\n\nYou can check by running: `ollama list`"
              : error
          }
        />
      </Form>
    );
  }

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Refine Text"
            onSubmit={handleSubmit}
            shortcut={{ modifiers: ["cmd"], key: "enter" }}
          />
        </ActionPanel>
      }
    >
      <Form.TextArea
        id="originalText"
        title="Selected Text"
        value={originalText}
        onChange={setOriginalText}
        placeholder="Selected text will appear here..."
        info="The text currently highlighted in your application"
      />

      <Form.Separator />

      <Form.TagPicker
        id="presets"
        title="Presets"
        value={presets}
        onChange={setPresets}
        placeholder="Select options..."
        info="Select tone, length, environment, and intent options"
      >
        <Form.TagPicker.Item value="casual" title="Casual" />
        <Form.TagPicker.Item value="formal" title="Formal" />
        <Form.TagPicker.Item value="friendly" title="Friendly" />
        <Form.TagPicker.Item value="professional" title="Professional" />
        <Form.TagPicker.Item value="concise" title="Concise" />
        <Form.TagPicker.Item value="detailed" title="Detailed" />
        <Form.TagPicker.Item value="shorten" title="Shorten" />
        <Form.TagPicker.Item value="lengthen" title="Lengthen" />
        <Form.TagPicker.Item value="LinkedIn DMs" title="LinkedIn DMs" />
        <Form.TagPicker.Item value="Professional Email" title="Professional Email" />
        <Form.TagPicker.Item value="Professional Message" title="Professional Message" />
        <Form.TagPicker.Item value="Personal Message" title="Personal Message" />
        <Form.TagPicker.Item value="convince" title="Convince / Persuade" />
        <Form.TagPicker.Item value="apologize" title="Apologize" />
        <Form.TagPicker.Item value="clarify" title="Clarify Complex Topics" />
      </Form.TagPicker>

      <Form.TextArea
        id="customInstructions"
        title="Custom Instructions"
        value={customInstructions}
        onChange={setCustomInstructions}
        placeholder="Add any specific instructions or requirements..."
        info="Provide additional custom instructions for refining the text"
      />
    </Form>
  );
}
