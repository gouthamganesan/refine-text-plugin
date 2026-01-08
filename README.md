# Refine Text: AI-Powered Privacy-First Writing Assistant

A Raycast extension designed for Product Managers to instantly refine text using local AI. This tool bridges the gap between high-quality writing and data security by keeping all processing 100% local via Ollama.

## 🚀 The Objective

As a PM, clear communication is my most frequent task. I built this tool to:

- **Accelerate Writing**: Streamline the "draft-to-polished" workflow for emails, PRDs, and Slack messages.
- **Ensure Data Privacy**: Eliminate the risk of leaking sensitive company data by using a completely local LLM.
- **Minimize Friction**: Create a lightweight UI that lives within my existing workflow (Raycast).

## ✨ Key Features

- **Context-Aware Presets**: Instantly toggle between tones (Formal, Professional, Casual) and environments (LinkedIn, Email, Slack).
- **Automatic Text Capture**: Pulls highlighted text from any app—no manual copy-pasting required.
- **Smart Clipboard Management**: Refines and replaces text while preserving your previous clipboard history.
- **Custom Logic Layer**: Uses structured output and delimiters to prevent "prompt leakage" and ensure clean, usable text every time.

## 🛠️ Solution & Learning Journey

- **Model Selection**: After testing various sizes, I chose Gemma 3:4b for its optimal balance of speed and logical reasoning—perfect for a "quick-tool" experience.
- **Leveraging APIs**: Offloaded the front-end to Raycast's API, allowing me to focus entirely on the backend logic and prompt efficiency.
- **Prompt Engineering**: Adopted Google's Prompt Engineering guidelines to improve output reliability. I implemented custom utilities using delimiters to overcome early issues with improper formatting.
- **Structured Outputs**: Integrated a structured output framework to ensure the model returns only the refined text, fixing common LLM issues like "Here is your refined text:" conversational filler.
- **Rapid Prototyping**: Used Cursor to build and deploy a fully functional MVP in under an hour.

## 📋 Requirements

- **Ollama**: Must be running locally.
- **Model**: `gemma3:4b` installed (`ollama pull gemma3:4b`).
- **Raycast**: Installed on macOS.

## 📖 How to Use

1. Select any text (a rough draft, an email, or a quick note).
2. Launch "Refine Text" via Raycast.
3. Select Presets (e.g., Tone: Professional, Intent: Persuade).
4. Execute: Press `Cmd + Enter`. The refined text is automatically pasted at your cursor.
