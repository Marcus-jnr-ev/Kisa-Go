import { GoogleGenAI } from '@google/genai';

const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash';
const DEFAULT_GEMINI_FALLBACK_MODELS = [
  'gemini-3.1-flash-lite',
  'gemini-3.6-flash',
  'gemini-4-hydrogen',
];

export function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.includes('placeholder')) {
    throw new Error('GEMINI_API_KEY environment variable is missing or unconfigured on the server.');
  }

  return new GoogleGenAI({ apiKey });
}

export function getGeminiModels(): string[] {
  const primaryModel = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const configuredFallbacks = process.env.GEMINI_FALLBACK_MODELS
    ?.split(',')
    .map((model) => model.trim())
    .filter(Boolean);
  const fallbackModels = configuredFallbacks?.length
    ? configuredFallbacks
    : DEFAULT_GEMINI_FALLBACK_MODELS;

  return [...new Set([primaryModel, ...fallbackModels])];
}

export function shouldFallbackGeminiModel(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  const status = 'status' in error
    ? error.status
    : 'statusCode' in error
      ? error.statusCode
      : undefined;

  return typeof status === 'number' &&
    (status === 404 || status === 408 || status === 429 || status >= 500);
}
