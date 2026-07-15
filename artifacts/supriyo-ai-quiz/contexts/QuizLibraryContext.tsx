import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { readJson, STORAGE_KEYS, writeJson } from '@/lib/storage';
import { generateId } from '@/lib/id';
import type { BookmarkedQuestion, QuizAttempt, QuizQuestion } from '@/types/quiz';

interface QuizLibraryContextValue {
  history: QuizAttempt[];
  bookmarks: BookmarkedQuestion[];
  isLoaded: boolean;
  addAttempt: (attempt: QuizAttempt) => void;
  removeAttempt: (id: string) => void;
  clearHistory: () => void;
  getAttempt: (id: string) => QuizAttempt | undefined;
  isBookmarked: (attemptId: string, questionId: string) => boolean;
  toggleBookmark: (attempt: { id: string; title: string }, question: QuizQuestion) => void;
  removeBookmark: (bookmarkId: string) => void;
}

const QuizLibraryContext = createContext<QuizLibraryContextValue | null>(null);

export function QuizLibraryProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<QuizAttempt[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkedQuestion[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    Promise.all([
      readJson<QuizAttempt[]>(STORAGE_KEYS.history, []),
      readJson<BookmarkedQuestion[]>(STORAGE_KEYS.bookmarks, []),
    ]).then(([savedHistory, savedBookmarks]) => {
      setHistory(savedHistory);
      setBookmarks(savedBookmarks);
      setIsLoaded(true);
    });
  }, []);

  const persistHistory = (next: QuizAttempt[]) => {
    setHistory(next);
    writeJson(STORAGE_KEYS.history, next);
  };

  const persistBookmarks = (next: BookmarkedQuestion[]) => {
    setBookmarks(next);
    writeJson(STORAGE_KEYS.bookmarks, next);
  };

  const addAttempt = (attempt: QuizAttempt) => {
    persistHistory([attempt, ...history]);
  };

  const removeAttempt = (id: string) => {
    persistHistory(history.filter((a) => a.id !== id));
  };

  const clearHistory = () => {
    persistHistory([]);
  };

  const getAttempt = (id: string) => history.find((a) => a.id === id);

  const isBookmarked = (attemptId: string, questionId: string) =>
    bookmarks.some((b) => b.attemptId === attemptId && b.id === questionId);

  const toggleBookmark = (attempt: { id: string; title: string }, question: QuizQuestion) => {
    const existing = bookmarks.find((b) => b.attemptId === attempt.id && b.id === question.id);
    if (existing) {
      persistBookmarks(bookmarks.filter((b) => b.bookmarkId !== existing.bookmarkId));
      return;
    }
    const bookmark: BookmarkedQuestion = {
      ...question,
      bookmarkId: generateId('bm'),
      attemptId: attempt.id,
      attemptTitle: attempt.title,
      bookmarkedAt: Date.now(),
    };
    persistBookmarks([bookmark, ...bookmarks]);
  };

  const removeBookmark = (bookmarkId: string) => {
    persistBookmarks(bookmarks.filter((b) => b.bookmarkId !== bookmarkId));
  };

  const value = useMemo(
    () => ({
      history,
      bookmarks,
      isLoaded,
      addAttempt,
      removeAttempt,
      clearHistory,
      getAttempt,
      isBookmarked,
      toggleBookmark,
      removeBookmark,
    }),
    [history, bookmarks, isLoaded],
  );

  return <QuizLibraryContext.Provider value={value}>{children}</QuizLibraryContext.Provider>;
}

export function useQuizLibrary() {
  const ctx = useContext(QuizLibraryContext);
  if (!ctx) throw new Error('useQuizLibrary must be used within a QuizLibraryProvider');
  return ctx;
}
