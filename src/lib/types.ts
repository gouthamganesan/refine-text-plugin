export interface RefinementOptions {
  presets?: string[];
  customInstructions?: string;
}

export interface FormValues {
  originalText: string;
  customInstructions: string;
  presets: string[];
}
