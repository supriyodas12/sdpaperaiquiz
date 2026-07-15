import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Difficulty, OcrMeta, QuizQuestion, SourceKind } from '@/types/quiz';

interface PendingSource {
  kind: SourceKind;
  images?: string[];
  pdfBase64?: string;
}

interface ActiveQuiz {
  questions: QuizQuestion[];
  sourceKind: SourceKind;
  difficulty: Difficulty;
  detectedLanguage: OcrMeta['detectedLanguage'];
  /** When set, completing this quiz should not be re-added as a brand-new
   * history entry title -- used for "retry" flows that reuse a title. */
  titleOverride?: string;
}

/**
 * Ephemeral (in-memory only, never persisted) session state used to pass
 * large objects between screens in the scan -> review -> quiz -> result
 * flow, since these are too large/complex for router params.
 */
interface QuizSessionContextValue {
  pendingSource: PendingSource | null;
  setPendingSource: (source: PendingSource | null) => void;

  extractedText: string;
  setExtractedText: (text: string) => void;
  ocrMeta: OcrMeta | null;
  setOcrMeta: (meta: OcrMeta | null) => void;

  pendingQuizConfig: { questionCount: number; difficulty: Difficulty } | null;
  setPendingQuizConfig: (config: { questionCount: number; difficulty: Difficulty } | null) => void;

  activeQuiz: ActiveQuiz | null;
  setActiveQuiz: (quiz: ActiveQuiz | null) => void;

  answers: (number | null)[];
  setAnswers: (answers: (number | null)[]) => void;
  quizStartedAt: number | null;
  setQuizStartedAt: (ts: number | null) => void;
}

const QuizSessionContext = createContext<QuizSessionContextValue | null>(null);

export function QuizSessionProvider({ children }: { children: ReactNode }) {
  const [pendingSource, setPendingSource] = useState<PendingSource | null>(null);
  const [extractedText, setExtractedText] = useState('');
  const [ocrMeta, setOcrMeta] = useState<OcrMeta | null>(null);
  const [pendingQuizConfig, setPendingQuizConfig] = useState<{ questionCount: number; difficulty: Difficulty } | null>(
    null,
  );
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuiz | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [quizStartedAt, setQuizStartedAt] = useState<number | null>(null);

  const value = useMemo(
    () => ({
      pendingSource,
      setPendingSource,
      extractedText,
      setExtractedText,
      ocrMeta,
      setOcrMeta,
      pendingQuizConfig,
      setPendingQuizConfig,
      activeQuiz,
      setActiveQuiz,
      answers,
      setAnswers,
      quizStartedAt,
      setQuizStartedAt,
    }),
    [pendingSource, extractedText, ocrMeta, pendingQuizConfig, activeQuiz, answers, quizStartedAt],
  );

  return <QuizSessionContext.Provider value={value}>{children}</QuizSessionContext.Provider>;
}

export function useQuizSession() {
  const ctx = useContext(QuizSessionContext);
  if (!ctx) throw new Error('useQuizSession must be used within a QuizSessionProvider');
  return ctx;
}
