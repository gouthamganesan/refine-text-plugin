# Refine Text

A Raycast extension that refines and improves selected text using Ollama AI with customizable presets.

## Features

- **Automatic Text Selection**: Captures highlighted text from any application
- **AI-Powered Refinement**: Uses Ollama (gemma3:1b) to improve text clarity and readability
- **Customizable Presets**: Choose from various tones, lengths, environments, and intents
- **Custom Instructions**: Add your own specific requirements
- **Smart Clipboard Handling**: Preserves your clipboard content

## Requirements

- Ollama running locally
- The `gemma3:1b` model installed (run `ollama pull gemma3:1b`)

## Usage

1. Select text in any application
2. Open Raycast and run "Refine Text"
3. Customize presets and add instructions if needed
4. Press Cmd+Enter to refine
5. The refined text will be copied to your clipboard

## Presets

- **Tone**: Casual, Formal, Friendly, Professional, Concise, Detailed
- **Length**: Shorten, Lengthen
- **Environment**: LinkedIn DMs, Professional Email, Professional Message, Personal Message
- **Intent**: Convince/Persuade, Apologize, Clarify Complex Topics
