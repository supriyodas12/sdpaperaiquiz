import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env["GEMINI_API_KEY"];

if (!apiKey) {
  throw new Error(
    "GEMINI_API_KEY environment variable is required but was not provided.",
  );
}

/**
 * Shared Gemini client used by every AI-powered route (OCR extraction,
 * quiz generation). Uses the user's own free-tier Google AI Studio key.
 */
export const genAI = new GoogleGenAI({ apiKey });

/**
 * Model used for every AI call. Flash handles vision + PDF input and
 * structured JSON output well, and is available on the Gemini free tier.
 */
export const AI_MODELS = {
  vision: "gemini-flash-latest",
  text: "gemini-flash-latest",
} as const;

/** Structured schema for the OCR/document-understanding response. */
export const ocrResponseSchema = {
  type: Type.OBJECT,
  properties: {
    extractedText: { type: Type.STRING },
    detectedLanguage: {
      type: Type.STRING,
      enum: ["bn", "en", "mixed", "unknown"],
    },
    containsMath: { type: Type.BOOLEAN },
    containsTable: { type: Type.BOOLEAN },
    containsDiagram: { type: Type.BOOLEAN },
    warnings: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: [
    "extractedText",
    "detectedLanguage",
    "containsMath",
    "containsTable",
    "containsDiagram",
    "warnings",
  ],
};

/** Structured schema for the quiz-generation response. */
export const quizResponseSchema = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctAnswerIndex: { type: Type.INTEGER },
          explanation: { type: Type.STRING },
          confidenceScore: { type: Type.NUMBER },
          difficulty: {
            type: Type.STRING,
            enum: ["easy", "medium", "hard"],
          },
        },
        required: [
          "id",
          "question",
          "options",
          "correctAnswerIndex",
          "explanation",
          "confidenceScore",
          "difficulty",
        ],
      },
    },
    detectedLanguage: {
      type: Type.STRING,
      enum: ["bn", "en", "mixed", "unknown"],
    },
  },
  required: ["questions", "detectedLanguage"],
};

/**
 * Splits a base64 data URI (e.g. "data:image/jpeg;base64,....") into its
 * mime type and raw base64 payload. Falls back to the given default mime
 * type when the string is already raw base64 without a data URI prefix.
 */
export function parseDataUri(
  value: string,
  fallbackMimeType: string,
): { mimeType: string; data: string } {
  const match = value.match(/^data:([^;]+);base64,(.*)$/s);
  if (match && match[1] && match[2]) {
    return { mimeType: match[1], data: match[2] };
  }
  return { mimeType: fallbackMimeType, data: value };
}
