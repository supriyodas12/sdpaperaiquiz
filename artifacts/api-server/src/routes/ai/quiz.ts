import { Router, type IRouter } from "express";
import { GenerateQuizBody, GenerateQuizResponse } from "@workspace/api-zod";
import { AI_MODELS, extractJson, openai } from "../../lib/ai";

const router: IRouter = Router();

function buildQuizPrompt(
  sourceText: string,
  questionCount: number,
  difficulty: "easy" | "medium" | "hard" | "mixed",
  language: "auto" | "bn" | "en",
): string {
  const languageLine =
    language === "auto"
      ? "Write the questions, options, and explanations in the SAME language as the source text (Bangla, English, or a mix, matching the source)."
      : language === "bn"
        ? "Write the questions, options, and explanations in Bangla."
        : "Write the questions, options, and explanations in English.";

  const difficultyLine =
    difficulty === "mixed"
      ? "Produce a balanced mix of easy, medium, and hard questions."
      : `All questions should be at a ${difficulty} difficulty level.`;

  return `You are an expert exam-question writer creating a high-quality multiple-choice quiz for students, based strictly on the source study material below.

SOURCE MATERIAL:
"""
${sourceText}
"""

Instructions:
1. Generate exactly ${questionCount} multiple-choice questions strictly grounded in the source material -- do not invent facts not supported by it.
2. ${difficultyLine}
3. ${languageLine}
4. Each question must have exactly 4 options. Exactly one must be correct; the other three must be plausible, well-constructed distractors (not obviously wrong, not silly).
5. Never produce two questions that test the same fact/concept in the same way -- ensure every question is meaningfully distinct (no duplicates or near-duplicates).
6. For every question, write a clear, detailed explanation of why the correct answer is correct (and briefly why the others are not), suitable for a student reviewing their mistake.
7. For every question, include a confidenceScore between 0 and 1 reflecting how well-supported the question and its correct answer are by the source material (1 = fully explicit in the text, lower = requires more inference).
8. Assign each question a difficulty of "easy", "medium", or "hard" reflecting its actual difficulty.
9. Assign each question a short unique id string (e.g. "q1", "q2", ...).

Respond with ONLY a single valid JSON object (no markdown fences, no commentary) matching exactly this shape:
{
  "questions": [
    {
      "id": string,
      "question": string,
      "options": [string, string, string, string],
      "correctAnswerIndex": number,   // 0-3, index into options
      "explanation": string,
      "confidenceScore": number,      // 0-1
      "difficulty": "easy" | "medium" | "hard"
    }
  ],
  "detectedLanguage": "bn" | "en" | "mixed" | "unknown"
}`;
}

router.post("/ai/quiz", async (req, res) => {
  const parseResult = GenerateQuizBody.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: parseResult.error.message });
    return;
  }

  const { sourceText, questionCount, difficulty, language } =
    parseResult.data;

  try {
    const completion = await openai.chat.completions.create({
      model: AI_MODELS.text,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "user",
          content: buildQuizPrompt(
            sourceText,
            questionCount,
            difficulty,
            language,
          ),
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    const parsed = extractJson<{
      questions: Array<{
        id: string;
        question: string;
        options: string[];
        correctAnswerIndex: number;
        explanation: string;
        confidenceScore: number;
        difficulty: "easy" | "medium" | "hard";
      }>;
      detectedLanguage: "bn" | "en" | "mixed" | "unknown";
    }>(raw);

    // Deduplicate near-identical questions defensively, even though the
    // prompt already asks the model to avoid duplicates.
    const seen = new Set<string>();
    const deduped = parsed.questions.filter((q) => {
      const key = q.question.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    const data = GenerateQuizResponse.parse({
      ...parsed,
      questions: deduped,
    });
    res.json(data);
  } catch (err) {
    req.log.error({ err }, "Quiz generation failed");
    res
      .status(502)
      .json({ error: "Failed to generate the quiz. Please try again." });
  }
});

export default router;
