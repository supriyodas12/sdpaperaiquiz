import OpenAI from "openai";

const apiKey = process.env["OPENAI_API_KEY"];

if (!apiKey) {
  throw new Error(
    "OPENAI_API_KEY environment variable is required but was not provided.",
  );
}

/**
 * Shared OpenAI client used by every AI-powered route (OCR extraction,
 * quiz generation). Uses the user's own OpenAI account/key.
 */
export const openai = new OpenAI({ apiKey });

/**
 * Models that support long documents and structured JSON output.
 * Kept in one place so we can bump them later without touching route logic.
 */
export const AI_MODELS = {
  /** Vision + PDF capable model used for OCR / document understanding. */
  vision: "gpt-4o",
  /** Text model used for quiz generation from plain extracted text. */
  text: "gpt-4o",
} as const;

/**
 * Models occasionally wrap JSON responses in markdown code fences even when
 * explicitly instructed not to. This strips those fences before parsing.
 */
export function extractJson<T>(raw: string): T {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const jsonText = fenced && fenced[1] ? fenced[1].trim() : trimmed;
  return JSON.parse(jsonText) as T;
}
