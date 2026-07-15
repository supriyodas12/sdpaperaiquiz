import { Router, type IRouter } from "express";
import {
  ExtractTextFromContentBody,
  ExtractTextFromContentResponse,
} from "@workspace/api-zod";
import { AI_MODELS, genAI, ocrResponseSchema, parseDataUri } from "../../lib/ai";

const router: IRouter = Router();

/**
 * Builds the instruction prompt for OCR + document understanding.
 * Kept explicit about Bangla/English mixing and structural detection
 * (math, tables, diagrams) since the source app targets Bangla-medium
 * students who often study from mixed-language textbooks.
 */
function buildOcrPrompt(languageHint: "auto" | "bn" | "en" | "mixed"): string {
  const hintLine =
    languageHint === "auto"
      ? "The document language is unknown -- detect it automatically."
      : `The user hints the document is primarily in: ${languageHint}.`;

  return `You are an expert OCR and document-understanding engine specialized in Bangla and English educational material, including documents that freely mix both languages (Banglish/mixed script), mathematical notation, tables, and diagrams.

${hintLine}

Read every page/image provided and:
1. Transcribe ALL visible text faithfully, preserving reading order, paragraph breaks, and list structure. Preserve Bangla text in Bangla script and English text in English script -- do not translate anything.
2. Carefully reconstruct mathematical equations and formulas using plain-text/Unicode math notation (e.g. x^2, sqrt(x), fractions as a/b, Greek letters spelled or as Unicode) since LaTeX cannot be rendered downstream.
3. If a table is present, reproduce it as a readable plain-text table (rows separated by newlines, columns separated by " | ").
4. If a diagram or figure is present, add a short bracketed description of what it depicts, e.g. "[Diagram: labeled cross-section of a plant cell]".
5. Correct obvious OCR artifacts (broken characters, stray symbols) using context, without altering the actual meaning or content.
6. Note anything you could not confidently read as a short warning string instead of guessing.

Return the extracted text, the detected language, and whether the content contains math, tables, or diagrams.`;
}

router.post("/ai/ocr", async (req, res) => {
  const parseResult = ExtractTextFromContentBody.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: parseResult.error.message });
    return;
  }

  const { images, pdfBase64, languageHint } = parseResult.data;

  if ((!images || images.length === 0) && !pdfBase64) {
    res
      .status(400)
      .json({ error: "Provide at least one image or a PDF document." });
    return;
  }

  try {
    const parts: Array<Record<string, unknown>> = [
      { text: buildOcrPrompt(languageHint) },
    ];

    if (pdfBase64) {
      const { mimeType, data } = parseDataUri(pdfBase64, "application/pdf");
      parts.push({ inlineData: { mimeType, data } });
    }

    for (const image of images ?? []) {
      const { mimeType, data } = parseDataUri(image, "image/jpeg");
      parts.push({ inlineData: { mimeType, data } });
    }

    const response = await genAI.models.generateContent({
      model: AI_MODELS.vision,
      contents: [{ role: "user", parts }],
      config: {
        responseMimeType: "application/json",
        responseSchema: ocrResponseSchema,
      },
    });

    const raw = response.text;
    if (!raw) {
      throw new Error("Empty response from AI provider");
    }

    const parsed = JSON.parse(raw) as {
      extractedText: string;
      detectedLanguage: "bn" | "en" | "mixed" | "unknown";
      containsMath: boolean;
      containsTable: boolean;
      containsDiagram: boolean;
      warnings: string[];
    };

    const data = ExtractTextFromContentResponse.parse(parsed);
    res.json(data);
  } catch (err) {
    req.log.error({ err }, "OCR extraction failed");
    res
      .status(502)
      .json({ error: "Failed to extract text from the document. Please try again." });
  }
});

export default router;
