export type Difficulty = 'easy' | 'medium' | 'hard' | 'mixed';
export type QuestionDifficulty = 'easy' | 'medium' | 'hard';
export type DetectedLanguage = 'bn' | 'en' | 'mixed' | 'unknown';
export type AiProvider = 'gemini' | 'openai' | 'claude' | 'deepseek' | 'ollama';
export type SourceKind = 'camera' | 'image' | 'pdf' | 'text' | 'bookmarks';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  confidenceScore: number;
  difficulty: QuestionDifficulty;
}

export interface QuizConfig {
  questionCount: number;
  difficulty: Difficulty;
}

export interface OcrMeta {
  detectedLanguage: DetectedLanguage;
  containsMath: boolean;
  containsTable: boolean;
  containsDiagram: boolean;
  warnings: string[];
}

/** A single completed (or in-progress) attempt at a generated quiz. */
export interface QuizAttempt {
  id: string;
  title: string;
  sourceKind: SourceKind;
  createdAt: number;
  questions: QuizQuestion[];
  answers: (number | null)[];
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  accuracy: number;
  timeTakenSeconds: number;
  difficulty: Difficulty;
  detectedLanguage: DetectedLanguage;
}

export interface BookmarkedQuestion extends QuizQuestion {
  bookmarkId: string;
  attemptId: string;
  attemptTitle: string;
  bookmarkedAt: number;
}
